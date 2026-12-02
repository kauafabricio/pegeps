import { z } from 'zod';
import { ADAPTATION_COOLDOWN_DAYS, TRAIL_MODULES_COUNT, TrailKind } from '../domain/index.js';
import {
  BadGatewayError,
  ConflictError,
  NotFoundError,
  TooManyRequestsError,
} from '../errors/AppError.js';
import type { ModuleRepository } from '../repositories/ModuleRepository.js';
import type { ProgressRepository } from '../repositories/ProgressRepository.js';
import type { TrailAdaptationRepository } from '../repositories/TrailAdaptationRepository.js';
import type { TrailEntity, TrailRepository } from '../repositories/TrailRepository.js';
import type { UserRepository } from '../repositories/UserRepository.js';
import { sanitizeModuleJustificativa, stripEmojis, type TrailAdapterAI } from './AiService.js';

export interface AdaptStatusOutput {
  canAdapt: boolean;
  cooldownDays: number;
  lastAdaptationAt: Date | null;
  nextAvailableAt: Date | null;
  daysRemaining: number;
}

const aiTrailResponseSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(400),
  modules: z
    .array(
      z.object({
        moduleId: z.string().min(1),
        justificativa: z.unknown().optional(),
      }),
    )
    .min(1),
});

interface ValidatedAiTrailPayload {
  title: string;
  description: string;
  modules: Array<{ moduleId: string; justificativa: string }>;
}

export class AdaptTrailService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly trailRepo: TrailRepository,
    private readonly moduleRepo: ModuleRepository,
    private readonly progressRepo: ProgressRepository,
    private readonly adaptationRepo: TrailAdaptationRepository,
    private readonly aiAdapter: TrailAdapterAI,
  ) {}

  async getStatus(userId: string): Promise<AdaptStatusOutput> {
    const latest = await this.adaptationRepo.findLatestByUserId(userId);
    if (!latest) {
      return {
        canAdapt: true,
        cooldownDays: ADAPTATION_COOLDOWN_DAYS,
        lastAdaptationAt: null,
        nextAvailableAt: null,
        daysRemaining: 0,
      };
    }

    const cooldownMs = ADAPTATION_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
    const nextAvailableAt = new Date(latest.createdAt.getTime() + cooldownMs);
    const diffMs = nextAvailableAt.getTime() - Date.now();

    if (diffMs <= 0) {
      return {
        canAdapt: true,
        cooldownDays: ADAPTATION_COOLDOWN_DAYS,
        lastAdaptationAt: latest.createdAt,
        nextAvailableAt: null,
        daysRemaining: 0,
      };
    }

    const daysRemaining = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
    return {
      canAdapt: false,
      cooldownDays: ADAPTATION_COOLDOWN_DAYS,
      lastAdaptationAt: latest.createdAt,
      nextAvailableAt,
      daysRemaining,
    };
  }

  async adaptWithAi(
    userId: string,
    context: string,
  ): Promise<{ trail: TrailEntity; adaptedAt: Date }> {
    const status = await this.getStatus(userId);
    if (!status.canAdapt) {
      throw new TooManyRequestsError(
        `Você já adaptou sua trilha com IA recentemente. Aguarde ${status.daysRemaining} dia(s) para uma nova adaptação gratuita.`,
        'ADAPTATION_COOLDOWN',
        { nextAvailableAt: status.nextAvailableAt, daysRemaining: status.daysRemaining },
      );
    }

    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new NotFoundError('Usuário não encontrado.');
    }

    const [catalogModules, progress, currentTrail] = await Promise.all([
      this.moduleRepo.findAllOrdered(),
      this.progressRepo.findByUserId(userId),
      user.activeTrailId ? this.trailRepo.findById(user.activeTrailId) : Promise.resolve(null),
    ]);

    const catalogIdSet = new Set(catalogModules.map((m) => m.id));
    const completedIds = (progress?.completedModuleIds ?? []).filter((id) => catalogIdSet.has(id));
    const completedSet = new Set(completedIds);

    if (catalogModules.length !== TRAIL_MODULES_COUNT) {
      throw new ConflictError(
        `O catálogo deve possuir exatamente ${TRAIL_MODULES_COUNT} módulos para montar a trilha.`,
        'INVALID_CATALOG_MODULES_COUNT',
      );
    }

    const remainingModules = catalogModules.filter((m) => !completedSet.has(m.id));
    if (remainingModules.length === 0) {
      throw new ConflictError(
        'Todos os módulos disponíveis no catálogo já foram concluídos.',
        'ALL_MODULES_COMPLETED',
      );
    }

    const remainingIdsSet = new Set(remainingModules.map((m) => m.id));
    let aiResult: ValidatedAiTrailPayload;
    try {
      const rawAiResult = await this.aiAdapter.adaptTrail({
        user,
        context,
        remainingModules,
      });
      const parsed = aiTrailResponseSchema.parse(rawAiResult);
      const seen = new Set<string>();
      const validatedModules: ValidatedAiTrailPayload['modules'] = [];

      for (const item of parsed.modules) {
        if (!remainingIdsSet.has(item.moduleId) || completedSet.has(item.moduleId) || seen.has(item.moduleId)) {
          throw new Error(`ID de módulo inválido retornado pela IA: ${item.moduleId}`);
        }
        seen.add(item.moduleId);
        validatedModules.push({
          moduleId: item.moduleId,
          justificativa: sanitizeModuleJustificativa(item.justificativa, item.moduleId),
        });
      }

      if (validatedModules.length !== remainingModules.length) {
        throw new Error(
          `A IA deve retornar todos os ${remainingModules.length} módulos disponíveis (recebido: ${validatedModules.length}).`,
        );
      }

      aiResult = {
        title: stripEmojis(parsed.title) || 'Trilha personalizada',
        description:
          stripEmojis(parsed.description) ||
          'Sequência de módulos adaptada para o seu momento atual.',
        modules: validatedModules,
      };
    } catch (err) {
      if (err instanceof BadGatewayError) {
        throw err;
      }
      throw new BadGatewayError(
        'Não conseguimos adaptar sua trilha com IA agora. Sua trilha atual foi mantida intacta. Tente novamente em instantes.',
      );
    }

    const preservedCompletedIds = this.preserveCompletedOrder(completedIds, currentTrail);
    const aiModuleIds = aiResult.modules.map((m) => m.moduleId);
    const finalModuleIds = [...preservedCompletedIds, ...aiModuleIds];
    if (finalModuleIds.length !== TRAIL_MODULES_COUNT) {
      throw new BadGatewayError(
        'Não conseguimos montar a trilha com os 5 módulos esperados. Tente novamente em instantes.',
      );
    }
    const firstNewModule = remainingModules.find((m) => m.id === aiModuleIds[0]);

    const moduleJustifications: Record<string, string | null> = {};
    for (const id of preservedCompletedIds) {
      const existing = currentTrail?.moduleJustifications?.[id];
      if (existing) {
        moduleJustifications[id] = existing;
      }
    }
    for (const item of aiResult.modules) {
      moduleJustifications[item.moduleId] = item.justificativa;
    }

    const createdTrail = await this.trailRepo.create({
      slug: `custom-${userId}-${Date.now()}`,
      title: aiResult.title,
      description: aiResult.description,
      kind: TrailKind.Custom,
      ownerId: userId,
      moduleIds: finalModuleIds,
      moduleJustifications,
      firstStep: firstNewModule
        ? `Começar por ${firstNewModule.title}`
        : 'Continuar sua trilha personalizada',
    });

    await this.userRepo.setActiveTrail(userId, createdTrail.id);
    const adaptation = await this.adaptationRepo.create({
      userId,
      context,
      resultTrailId: createdTrail.id,
    });

    return {
      trail: createdTrail,
      adaptedAt: adaptation.createdAt,
    };
  }

  private preserveCompletedOrder(
    completedIds: string[],
    currentTrail: TrailEntity | null,
  ): string[] {
    if (!currentTrail) {
      return completedIds;
    }
    const completedSet = new Set(completedIds);
    const ordered = currentTrail.moduleIds.filter((id) => completedSet.has(id));
    for (const id of completedIds) {
      if (!ordered.includes(id)) {
        ordered.push(id);
      }
    }
    return ordered;
  }
}
