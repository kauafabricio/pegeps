import {
  ASSESSMENT_PASS_THRESHOLD,
  ASSESSMENT_QUESTIONS_COUNT,
  ModuleStatus,
  type ModuleWithStatus,
} from '../domain/index.js';
import { loadDerivedTrailModules } from './TrailService.js';
import { ForbiddenError, NotFoundError, ValidationError } from '../errors/AppError.js';
import type { AssessmentVariantDoc } from '../models/AssessmentBank.js';
import type { AssessmentRepository } from '../repositories/AssessmentRepository.js';
import type { ModuleRepository } from '../repositories/ModuleRepository.js';
import type { ProgressRepository } from '../repositories/ProgressRepository.js';
import type { TrailRepository } from '../repositories/TrailRepository.js';
import type { UserRepository } from '../repositories/UserRepository.js';

export interface AssessmentOverviewItem extends ModuleWithStatus {
  attemptsCount: number;
  lastScore?: number;
}

export interface AssessmentOverview {
  completedCount: number;
  totalModules: number;
  percentage: number;
  modules: AssessmentOverviewItem[];
}

export interface PublicAssessmentQuestion {
  id: string;
  statement: string;
  conceptId: string;
  conceptName?: string;
  options: Array<{ id: string; text: string }>;
}

export interface StartedAssessment {
  moduleId: string;
  moduleTitle: string;
  variantId: string;
  passThreshold: number;
  questions: PublicAssessmentQuestion[];
}

export interface ConceptResultFeedback {
  id: string;
  name: string;
  correct: number;
  total: number;
  demonstrated: boolean;
  feedback: string;
}

export interface SubmittedAssessmentResult {
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  scorePercentage: number;
  passThreshold: number;
  moduleTitle: string;
  demonstratedConcepts: Array<{ id: string; name: string; feedback?: string }>;
  conceptFeedback: ConceptResultFeedback[];
  nextModule: { id: string; title: string } | null;
  completedCount: number;
  totalModules: number;
  questionFeedback: Array<{
    questionId: string;
    conceptId: string;
    conceptName: string;
    isCorrect: boolean;
    correctOptionId: string;
    explanation: string;
  }>;
}

export interface AssessmentReviewQuestion {
  questionId: string;
  statement: string;
  conceptId: string;
  conceptName: string;
  options: Array<{ id: string; text: string }>;
  selectedOptionId: string;
  correctOptionId: string;
  isCorrect: boolean;
  explanation: string;
}

export interface AssessmentReviewResult {
  moduleId: string;
  moduleTitle: string;
  moduleSlug: string;
  variantId: string;
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  scorePercentage: number;
  passThreshold: number;
  attemptsCount: number;
  completedAt: string;
  demonstratedConcepts: Array<{ id: string; name: string; feedback?: string }>;
  conceptFeedback: ConceptResultFeedback[];
  questions: AssessmentReviewQuestion[];
}

export class AssessmentService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly trailRepo: TrailRepository,
    private readonly moduleRepo: ModuleRepository,
    private readonly progressRepo: ProgressRepository,
    private readonly assessmentRepo: AssessmentRepository,
  ) {}

  async getOverview(userId: string): Promise<AssessmentOverview> {
    const derived = await this.getUserDerivedModules(userId);
    const items = await Promise.all(
      derived.map(async (mod) => {
        const attempts = await this.assessmentRepo.findAttemptsByUserAndModule(
          userId,
          mod.moduleId,
        );
        const lastAttempt = attempts.at(-1);
        return {
          ...mod,
          attemptsCount: attempts.length,
          lastScore: lastAttempt?.correctCount,
        };
      }),
    );

    const completedCount = items.filter((m) => m.status === ModuleStatus.Concluido).length;
    const totalModules = items.length;
    const percentage = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

    return {
      completedCount,
      totalModules,
      percentage,
      modules: items,
    };
  }

  async startAssessment(userId: string, moduleId: string): Promise<StartedAssessment> {
    const unlocked = await this.requireUnlockedModule(userId, moduleId);
    const bank = await this.assessmentRepo.findBankByModuleId(moduleId);
    if (!bank || bank.variants.length === 0) {
      throw new NotFoundError('Banco de avaliações não encontrado para este módulo.');
    }

    const attempts = await this.assessmentRepo.findAttemptsByUserAndModule(userId, moduleId);
    const variant = this.pickNextVariant(bank.variants, attempts.map((a) => a.variantId));
    const conceptNameById = new Map(unlocked.concepts.map((c) => [c.id, c.name]));

    return {
      moduleId,
      moduleTitle: unlocked.title,
      variantId: variant.variantId,
      passThreshold: ASSESSMENT_PASS_THRESHOLD,
      questions: variant.questions.map((q) => ({
        id: q.id,
        statement: q.statement,
        conceptId: q.conceptId,
        conceptName: conceptNameById.get(q.conceptId) ?? q.conceptId,
        options: q.options,
      })),
    };
  }

  async submitAssessment(
    userId: string,
    moduleId: string,
    input: {
      variantId: string;
      answers: Array<{ questionId: string; selectedOptionId: string }>;
    },
  ): Promise<SubmittedAssessmentResult> {
    const unlocked = await this.requireUnlockedModule(userId, moduleId);
    const bank = await this.assessmentRepo.findBankByModuleId(moduleId);
    if (!bank) {
      throw new NotFoundError('Banco de avaliações não encontrado para este módulo.');
    }

    const variant = bank.variants.find((v) => v.variantId === input.variantId);
    if (!variant) {
      throw new ValidationError('Variante de avaliação inválida para este módulo.');
    }

    if (variant.questions.length !== ASSESSMENT_QUESTIONS_COUNT) {
      throw new ValidationError('Configuração de avaliação inconsistente.');
    }

    const answerMap = new Map<string, string>();
    for (const ans of input.answers) {
      answerMap.set(ans.questionId, ans.selectedOptionId);
    }

    if (answerMap.size !== variant.questions.length) {
      throw new ValidationError(
        `Responda todas as ${variant.questions.length} perguntas da avaliação.`,
      );
    }

    const evaluation = this.evaluateVariantAnswers(variant, answerMap, unlocked.concepts, true);
    const passed = evaluation.correctCount >= ASSESSMENT_PASS_THRESHOLD;

    await this.assessmentRepo.createAttempt({
      userId,
      moduleId,
      variantId: variant.variantId,
      answers: input.answers,
      correctCount: evaluation.correctCount,
      passed,
    });

    if (passed) {
      await this.progressRepo.markModuleCompleted(userId, moduleId);
    }

    const updatedModules = await this.getUserDerivedModules(userId);
    const nextUnlocked = updatedModules.find((m) => m.status === ModuleStatus.Desbloqueado);
    const completedCount = updatedModules.filter((m) => m.status === ModuleStatus.Concluido).length;

    return {
      passed,
      correctCount: evaluation.correctCount,
      totalQuestions: variant.questions.length,
      scorePercentage: evaluation.scorePercentage,
      passThreshold: ASSESSMENT_PASS_THRESHOLD,
      moduleTitle: unlocked.title,
      demonstratedConcepts: evaluation.demonstratedConcepts,
      conceptFeedback: evaluation.conceptFeedback,
      nextModule: nextUnlocked ? { id: nextUnlocked.moduleId, title: nextUnlocked.title } : null,
      completedCount,
      totalModules: updatedModules.length,
      questionFeedback: evaluation.questionFeedback,
    };
  }

  async reviewAssessment(userId: string, moduleId: string): Promise<AssessmentReviewResult> {
    const derived = await this.getUserDerivedModules(userId);
    const target = derived.find((m) => m.moduleId === moduleId);
    if (!target) {
      throw new NotFoundError('Módulo não faz parte da sua trilha ativa.');
    }
    if (target.status !== ModuleStatus.Concluido) {
      throw new ForbiddenError(
        'Apenas módulos concluídos podem ter a avaliação revisada.',
        'ASSESSMENT_NOT_COMPLETED',
      );
    }

    const attempts = await this.assessmentRepo.findAttemptsByUserAndModule(userId, moduleId);
    const attempt = attempts.filter((a) => a.passed).at(-1) ?? attempts.at(-1);
    if (!attempt) {
      throw new NotFoundError('Nenhuma tentativa registrada para este módulo.', 'ATTEMPT_NOT_FOUND');
    }

    const bank = await this.assessmentRepo.findBankByModuleId(moduleId);
    const variant = bank?.variants.find((v) => v.variantId === attempt.variantId);
    if (!variant) {
      throw new NotFoundError('Banco de avaliações não encontrado para esta tentativa.');
    }

    const answerMap = new Map<string, string>();
    for (const ans of attempt.answers) {
      answerMap.set(ans.questionId, ans.selectedOptionId);
    }

    const evaluation = this.evaluateVariantAnswers(variant, answerMap, target.concepts, false);

    return {
      moduleId: target.moduleId,
      moduleTitle: target.title,
      moduleSlug: target.slug,
      variantId: variant.variantId,
      passed: attempt.passed,
      correctCount: evaluation.correctCount,
      totalQuestions: variant.questions.length,
      scorePercentage: evaluation.scorePercentage,
      passThreshold: ASSESSMENT_PASS_THRESHOLD,
      attemptsCount: attempts.length,
      completedAt: attempt.createdAt.toISOString(),
      demonstratedConcepts: evaluation.demonstratedConcepts,
      conceptFeedback: evaluation.conceptFeedback,
      questions: evaluation.reviewQuestions,
    };
  }

  private evaluateVariantAnswers(
    variant: AssessmentVariantDoc,
    answerMap: Map<string, string>,
    concepts: ModuleWithStatus['concepts'],
    strictValidation: boolean,
  ): {
    correctCount: number;
    scorePercentage: number;
    questionFeedback: SubmittedAssessmentResult['questionFeedback'];
    reviewQuestions: AssessmentReviewQuestion[];
    conceptFeedback: ConceptResultFeedback[];
    demonstratedConcepts: Array<{ id: string; name: string; feedback?: string }>;
  } {
    let correctCount = 0;
    const conceptNameById = new Map(concepts.map((c) => [c.id, c.name]));
    const conceptStats = new Map<
      string,
      { total: number; correct: number; correctExp?: string; missedExp?: string; anyExp?: string }
    >();

    const reviewQuestions: AssessmentReviewQuestion[] = [];
    const questionFeedback: SubmittedAssessmentResult['questionFeedback'] = [];

    for (const q of variant.questions) {
      const selected = answerMap.get(q.id) ?? '';
      if (strictValidation && (!selected || !q.options.some((o) => o.id === selected))) {
        throw new ValidationError(`Resposta inválida para a questão ${q.id}.`);
      }

      const isCorrect = selected === q.correctOptionId;
      if (isCorrect) {
        correctCount += 1;
      }

      const conceptName = conceptNameById.get(q.conceptId) ?? q.conceptId;
      const prev = conceptStats.get(q.conceptId) ?? { total: 0, correct: 0 };
      conceptStats.set(q.conceptId, {
        total: prev.total + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
        correctExp: prev.correctExp ?? (isCorrect ? q.explanation : undefined),
        missedExp: prev.missedExp ?? (!isCorrect ? q.explanation : undefined),
        anyExp: prev.anyExp ?? q.explanation,
      });

      questionFeedback.push({
        questionId: q.id,
        conceptId: q.conceptId,
        conceptName,
        isCorrect,
        correctOptionId: q.correctOptionId,
        explanation: q.explanation,
      });

      reviewQuestions.push({
        questionId: q.id,
        statement: q.statement,
        conceptId: q.conceptId,
        conceptName,
        options: q.options,
        selectedOptionId: selected,
        correctOptionId: q.correctOptionId,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const conceptFeedback: ConceptResultFeedback[] = concepts
      .filter((concept) => conceptStats.has(concept.id))
      .map((concept) => {
        const stat = conceptStats.get(concept.id)!;
        const demonstrated = stat.correct > 0 && stat.correct >= Math.ceil(stat.total / 2);
        const feedback = demonstrated
          ? (stat.correctExp ?? stat.anyExp ?? '')
          : (stat.missedExp ?? stat.anyExp ?? '');
        return {
          id: concept.id,
          name: concept.name,
          correct: stat.correct,
          total: stat.total,
          demonstrated,
          feedback,
        };
      });

    const demonstratedConcepts = conceptFeedback
      .filter((c) => c.demonstrated)
      .map(({ id, name, feedback }) => ({ id, name, feedback }));

    const totalQuestions = variant.questions.length;
    const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    return {
      correctCount,
      scorePercentage,
      questionFeedback,
      reviewQuestions,
      conceptFeedback,
      demonstratedConcepts,
    };
  }

  private pickNextVariant(
    variants: AssessmentVariantDoc[],
    usedVariantIds: string[],
  ): AssessmentVariantDoc {
    const cycleSize = variants.length;
    const currentCycleStart = Math.floor(usedVariantIds.length / cycleSize) * cycleSize;
    const usedInCurrentCycle = new Set(usedVariantIds.slice(currentCycleStart));

    const unused = variants.find((v) => !usedInCurrentCycle.has(v.variantId));
    return unused ?? variants[usedVariantIds.length % cycleSize];
  }

  private async getUserDerivedModules(userId: string): Promise<ModuleWithStatus[]> {
    const user = await this.userRepo.findById(userId);
    if (!user || !user.activeTrailId) {
      throw new NotFoundError('Nenhuma trilha ativa encontrada para o usuário.');
    }

    const trail = await this.trailRepo.findById(user.activeTrailId);
    if (!trail) {
      throw new NotFoundError('Trilha ativa não encontrada.');
    }

    const progress = await this.progressRepo.findByUserId(userId);
    return loadDerivedTrailModules(
      trail,
      this.moduleRepo,
      progress?.completedModuleIds ?? [],
    );
  }

  private async requireUnlockedModule(userId: string, moduleId: string): Promise<ModuleWithStatus> {
    const derived = await this.getUserDerivedModules(userId);
    const target = derived.find((m) => m.moduleId === moduleId);
    if (!target) {
      throw new NotFoundError('Módulo não faz parte da sua trilha ativa.');
    }
    if (target.status !== ModuleStatus.Desbloqueado) {
      throw new ForbiddenError(
        'Apenas o módulo atualmente desbloqueado pode ter sua avaliação respondida.',
        'MODULE_LOCKED',
      );
    }
    return target;
  }
}
