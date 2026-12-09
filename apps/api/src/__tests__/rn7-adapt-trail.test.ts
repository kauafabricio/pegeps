import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModuleStatus, TRAIL_MODULES_COUNT, TrailKind } from '../domain/index.js';
import { BadGatewayError, ConflictError, TooManyRequestsError } from '../errors/AppError.js';
import { ModuleModel } from '../models/Module.js';
import { TrailAdaptationModel } from '../models/TrailAdaptation.js';
import { TrailModel } from '../models/Trail.js';
import { ModuleRepository } from '../repositories/ModuleRepository.js';
import { ProgressRepository } from '../repositories/ProgressRepository.js';
import { TrailAdaptationRepository } from '../repositories/TrailAdaptationRepository.js';
import { TrailRepository } from '../repositories/TrailRepository.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { AdaptTrailService } from '../services/AdaptTrailService.js';
import {
  buildAdaptTrailPrompt,
  DEFAULT_MODULE_JUSTIFICATIVA,
  MAX_JUSTIFICATIVA_LENGTH,
  sanitizeModuleJustificativa,
  stripEmojis,
  type AdaptTrailAiInput,
  type TrailAdapterAI,
} from '../services/AiService.js';
import { TrailService } from '../services/TrailService.js';
import { clearTestDb, connectTestDb, disconnectTestDb } from './setup-db.js';

describe('RN7 — Adaptação de trilha com IA (cooldown 7d, validação, falha não consome)', () => {
  const userRepo = new UserRepository();
  const trailRepo = new TrailRepository();
  const moduleRepo = new ModuleRepository();
  const progressRepo = new ProgressRepository();
  const adaptationRepo = new TrailAdaptationRepository();

  let userId: string;
  let mod1Id: string;
  let mod2Id: string;
  let mod3Id: string;
  let mod4Id: string;
  let mod5Id: string;

  beforeAll(async () => {
    await connectTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();

    const createdModules = await Promise.all(
      [1, 2, 3, 4, 5].map((order) =>
        ModuleModel.create({
          slug: `mod-${order}`,
          title: `Módulo ${order}`,
          description: `Desc ${order}`,
          order,
          concepts: [{ id: `c-${order}`, name: `Conceito ${order}` }],
        }),
      ),
    );
    [mod1Id, mod2Id, mod3Id, mod4Id, mod5Id] = createdModules.map((m) => m._id.toString());

    const trail = await TrailModel.create({
      slug: 'trilha-base',
      title: 'Trilha Base',
      description: 'Desc',
      kind: TrailKind.Default,
      firstStep: 'Começar',
      moduleIds: createdModules.map((m) => m._id),
    });

    const user = await userRepo.create({
      name: 'Teste IA',
      email: 'rn7@pegeps.test',
      passwordHash: 'hash',
    });
    userId = user.id;
    await userRepo.setActiveTrail(userId, trail.id);
    await progressRepo.markModuleCompleted(userId, mod1Id);
  });

  it('falha da IA (ID inválido ou omissão de módulos) não consome o limite de 7 dias', async () => {
    const failingAi: TrailAdapterAI = {
      adaptTrail: vi.fn().mockResolvedValue({
        title: 'Trilha inválida',
        description: 'Tentando incluir módulo já concluído.',
        modules: [
          { moduleId: mod1Id, justificativa: 'Teste inválido.' }, // mod1 já concluído -> inválido
          { moduleId: mod2Id, justificativa: 'Justificativa 2' },
          { moduleId: mod3Id, justificativa: 'Justificativa 3' },
          { moduleId: mod4Id, justificativa: 'Justificativa 4' },
        ],
      }),
    };

    const service = new AdaptTrailService(
      userRepo,
      trailRepo,
      moduleRepo,
      progressRepo,
      adaptationRepo,
      failingAi,
    );

    await expect(service.adaptWithAi(userId, 'Preciso melhorar priorização.')).rejects.toBeInstanceOf(
      BadGatewayError,
    );

    const incompleteAi: TrailAdapterAI = {
      adaptTrail: vi.fn().mockResolvedValue({
        title: 'Trilha incompleta',
        description: 'Omitiu módulos restantes.',
        modules: [{ moduleId: mod2Id, justificativa: 'Só 1 módulo' }],
      }),
    };

    const incompleteService = new AdaptTrailService(
      userRepo,
      trailRepo,
      moduleRepo,
      progressRepo,
      adaptationRepo,
      incompleteAi,
    );

    await expect(
      incompleteService.adaptWithAi(userId, 'Preciso melhorar priorização.'),
    ).rejects.toBeInstanceOf(BadGatewayError);

    const statusAfterFailure = await service.getStatus(userId);
    expect(statusAfterFailure.canAdapt).toBe(true);
    expect(await TrailAdaptationModel.countDocuments({ userId })).toBe(0);
  });

  it('cria trilha customizada fixa com 5 módulos e justificativa por módulo, preserva concluídos e aplica cooldown de 7 dias', async () => {
    const justificativaMod2 =
      'Você quer organizar entregas com o time, então Scrum te dá ritmo rápido.';
    const validAi: TrailAdapterAI = {
      adaptTrail: vi.fn().mockResolvedValue({
        title: 'Trilha Focada em Metodologias',
        description: 'Sequência adaptada para o momento atual da startup.',
        modules: [
          { moduleId: mod2Id, justificativa: `${justificativaMod2} \u{1F680}` },
          { moduleId: mod4Id, justificativa: 'Ajustar rituais ajuda seu time pequeno.' },
          { moduleId: mod3Id, justificativa: 'Priorizar backlog evita retrabalho.' },
          { moduleId: mod5Id, justificativa: 'Métricas mostram se o produto tracionou.' },
        ],
      }),
    };

    const service = new AdaptTrailService(
      userRepo,
      trailRepo,
      moduleRepo,
      progressRepo,
      adaptationRepo,
      validAi,
    );
    const trailService = new TrailService(userRepo, trailRepo, moduleRepo, progressRepo);

    const result = await service.adaptWithAi(userId, 'Quero organizar entregas com Scrum.');
    expect(result.trail.kind).toBe(TrailKind.Custom);
    expect(result.trail.moduleIds).toHaveLength(TRAIL_MODULES_COUNT);
    expect(result.trail.moduleIds).toEqual([mod1Id, mod2Id, mod4Id, mod3Id, mod5Id]);
    expect(result.trail.moduleJustifications?.[mod2Id]).toBe(justificativaMod2);

    const graph = await trailService.getActiveTrailGraph(userId);
    expect(graph.modules).toHaveLength(TRAIL_MODULES_COUNT);
    expect(graph.modules[0].justificativa).toBeNull(); // módulo antigo sem justificativa não quebra
    expect(graph.modules[1].justificativa).toBe(justificativaMod2);

    const status = await service.getStatus(userId);
    expect(status.canAdapt).toBe(false);
    expect(status.cooldownDays).toBe(7);
    expect(status.daysRemaining).toBeGreaterThan(0);
    expect(status.daysRemaining).toBeLessThanOrEqual(7);

    await expect(service.adaptWithAi(userId, 'Nova tentativa imediata.')).rejects.toBeInstanceOf(
      TooManyRequestsError,
    );
  });

  it('bloqueia nova adaptação antes de completar 7 dias e libera após exatamente 7 dias', async () => {
    const validAi: TrailAdapterAI = {
      adaptTrail: vi.fn().mockResolvedValue({
        title: 'Trilha Ciclo 7 Dias',
        description: 'Sequência adaptada para o momento atual da startup.',
        modules: [
          { moduleId: mod2Id, justificativa: 'Justificativa 2' },
          { moduleId: mod3Id, justificativa: 'Justificativa 3' },
          { moduleId: mod4Id, justificativa: 'Justificativa 4' },
          { moduleId: mod5Id, justificativa: 'Justificativa 5' },
        ],
      }),
    };

    const service = new AdaptTrailService(
      userRepo,
      trailRepo,
      moduleRepo,
      progressRepo,
      adaptationRepo,
      validAi,
    );

    await service.adaptWithAi(userId, 'Primeira adaptação para testar janela de 7 dias.');

    const sixDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);
    await TrailAdaptationModel.collection.updateOne({}, { $set: { createdAt: sixDaysAgo } });

    const statusAt6Days = await service.getStatus(userId);
    expect(statusAt6Days.canAdapt).toBe(false);
    expect(statusAt6Days.cooldownDays).toBe(7);
    expect(statusAt6Days.daysRemaining).toBe(1);

    await expect(
      service.adaptWithAi(userId, 'Tentativa após 6 dias deve continuar bloqueada.'),
    ).rejects.toBeInstanceOf(TooManyRequestsError);

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 - 1000);
    await TrailAdaptationModel.collection.updateOne({}, { $set: { createdAt: sevenDaysAgo } });

    const statusAt7Days = await service.getStatus(userId);
    expect(statusAt7Days.canAdapt).toBe(true);
    expect(statusAt7Days.daysRemaining).toBe(0);

    const secondAdaptation = await service.adaptWithAi(
      userId,
      'Tentativa após 7 dias deve ser permitida normalmente.',
    );
    expect(secondAdaptation.trail.title).toBe('Trilha Ciclo 7 Dias');
  });

  it('aplica fallback e loga erro quando justificativa vem vazia ou malformada sem interromper trilha', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const malformedAi: TrailAdapterAI = {
        adaptTrail: vi.fn().mockResolvedValue({
          title: 'Trilha com Fallback',
          description: 'Mesmo com justificativa vazia a trilha deve ser criada.',
          modules: [
            { moduleId: mod2Id, justificativa: '   ' },
            { moduleId: mod3Id, justificativa: 'Priorize o que gera impacto primeiro.' },
            { moduleId: mod4Id, justificativa: 'Alinhe o time com rituais curtos.' },
            { moduleId: mod5Id, justificativa: 'Acompanhe métricas essenciais.' },
          ],
        }),
      };

      const service = new AdaptTrailService(
        userRepo,
        trailRepo,
        moduleRepo,
        progressRepo,
        adaptationRepo,
        malformedAi,
      );
      const trailService = new TrailService(userRepo, trailRepo, moduleRepo, progressRepo);

      const result = await service.adaptWithAi(userId, 'Preciso melhorar nossa rotina de entregas.');
      expect(result.trail.moduleIds).toHaveLength(TRAIL_MODULES_COUNT);
      expect(result.trail.moduleJustifications?.[mod2Id]).toBe(DEFAULT_MODULE_JUSTIFICATIVA);
      expect(errorSpy).toHaveBeenCalled();

      const graph = await trailService.getActiveTrailGraph(userId);
      expect(graph.modules).toHaveLength(TRAIL_MODULES_COUNT);
      expect(graph.modules[1].justificativa).toBe(DEFAULT_MODULE_JUSTIFICATIVA);

      const truncated = sanitizeModuleJustificativa('a'.repeat(250), mod2Id);
      expect(truncated.length).toBeLessThanOrEqual(MAX_JUSTIFICATIVA_LENGTH);
      expect(sanitizeModuleJustificativa(null, mod2Id)).toBe(DEFAULT_MODULE_JUSTIFICATIVA);
      expect(stripEmojis('Foco em MVP \u{1F680} \u2728!')).toBe('Foco em MVP!');
    } finally {
      errorSpy.mockRestore();
    }
  });

  it('completa trilha legada parcial para o número fixo de 5 módulos no grafo', async () => {
    const partialTrail = await TrailModel.create({
      slug: 'trilha-parcial-legada',
      title: 'Trilha Parcial',
      description: 'Criada antes do ajuste de 5 módulos.',
      kind: TrailKind.Custom,
      firstStep: 'Começar',
      moduleIds: [mod1Id, mod2Id],
    });
    await userRepo.setActiveTrail(userId, partialTrail.id);

    const trailService = new TrailService(userRepo, trailRepo, moduleRepo, progressRepo);
    const graph = await trailService.getActiveTrailGraph(userId);
    expect(graph.modules).toHaveLength(TRAIL_MODULES_COUNT);
    expect(graph.progress.totalModules).toBe(TRAIL_MODULES_COUNT);
    expect(graph.modules.map((m) => m.moduleId)).toEqual([
      mod1Id,
      mod2Id,
      mod3Id,
      mod4Id,
      mod5Id,
    ]);
  });

  it('com catálogo de 10 módulos, envia todos os disponíveis do banco para a IA e seleciona 5 para a trilha', async () => {
    const extraModules = await Promise.all(
      [6, 7, 8, 9, 10].map((order) =>
        ModuleModel.create({
          slug: `mod-${order}`,
          title: `Módulo ${order}`,
          description: `Desc ${order}`,
          order,
          concepts: [{ id: `c-${order}`, name: `Conceito ${order}` }],
        }),
      ),
    );
    const [mod6Id, mod7Id, mod8Id, mod9Id, mod10Id] = extraModules.map((m) => m._id.toString());

    let capturedInput: AdaptTrailAiInput | undefined;
    const valid10CatalogAi: TrailAdapterAI = {
      adaptTrail: vi.fn().mockImplementation(async (input: AdaptTrailAiInput) => {
        capturedInput = input;
        return {
          title: 'Trilha Focada em Qualidade e Controle',
          description: 'Seleciona 4 novos módulos dentre os 9 disponíveis para completar 5.',
          modules: [
            { moduleId: mod6Id, justificativa: 'Estruture o projeto antes de escalar entregas.' },
            { moduleId: mod9Id, justificativa: 'CI/CD e DoD reduzem retrabalho no produto.' },
            { moduleId: mod3Id, justificativa: 'Priorizar backlog mantém foco no que gera valor.' },
            { moduleId: mod10Id, justificativa: 'Post-mortems fortalecem melhoria contínua.' },
          ],
        };
      }),
    };

    const service = new AdaptTrailService(
      userRepo,
      trailRepo,
      moduleRepo,
      progressRepo,
      adaptationRepo,
      valid10CatalogAi,
    );
    const trailService = new TrailService(userRepo, trailRepo, moduleRepo, progressRepo);

    const result = await service.adaptWithAi(
      userId,
      'Preciso estruturar qualidade, CI/CD e encerramento de projetos.',
    );

    expect(capturedInput).toBeDefined();
    expect(capturedInput?.remainingModules).toHaveLength(9);
    expect(capturedInput?.completedModules?.map((m) => m.id)).toEqual([mod1Id]);
    expect(capturedInput?.targetCount).toBe(4);

    const prompt = buildAdaptTrailPrompt(capturedInput!);
    expect(prompt).toContain('Módulo 6');
    expect(prompt).toContain('Módulo 10');
    expect(prompt).toContain('Módulos já concluídos pelo usuário');
    expect(prompt).toContain('selecione EXATAMENTE 4 módulos dentre os 9');

    expect(result.trail.moduleIds).toHaveLength(TRAIL_MODULES_COUNT);
    expect(result.trail.moduleIds).toEqual([mod1Id, mod6Id, mod9Id, mod3Id, mod10Id]);

    const graph = await trailService.getActiveTrailGraph(userId);
    expect(graph.modules).toHaveLength(TRAIL_MODULES_COUNT);
    expect(graph.modules[0].status).toBe(ModuleStatus.Concluido);
    expect(graph.modules[1].moduleId).toBe(mod6Id);
    expect(graph.modules[1].status).toBe(ModuleStatus.Desbloqueado);
    expect(mod7Id).toBeDefined();
    expect(mod8Id).toBeDefined();
  });

  it('rejeita quando IA retorna quantidade diferente do targetCount em catálogo com 10 módulos sem consumir cooldown', async () => {
    const extraModules = await Promise.all(
      [6, 7, 8, 9, 10].map((order) =>
        ModuleModel.create({
          slug: `mod-${order}`,
          title: `Módulo ${order}`,
          description: `Desc ${order}`,
          order,
          concepts: [{ id: `c-${order}`, name: `Conceito ${order}` }],
        }),
      ),
    );

    const wrongCountAi: TrailAdapterAI = {
      adaptTrail: vi.fn().mockResolvedValue({
        title: 'Trilha com módulos extras',
        description: 'Retornou 5 módulos em vez de 4 para quem já concluiu 1.',
        modules: extraModules.map((m) => ({
          moduleId: m._id.toString(),
          justificativa: 'Módulo adicional fora do limite esperado.',
        })),
      }),
    };

    const service = new AdaptTrailService(
      userRepo,
      trailRepo,
      moduleRepo,
      progressRepo,
      adaptationRepo,
      wrongCountAi,
    );

    await expect(
      service.adaptWithAi(userId, 'Quero mudar para módulos de execução e qualidade.'),
    ).rejects.toBeInstanceOf(BadGatewayError);

    const status = await service.getStatus(userId);
    expect(status.canAdapt).toBe(true);
    expect(await TrailAdaptationModel.countDocuments({ userId })).toBe(0);
  });

  it('quando os 5 módulos da trilha atual já foram concluídos, monta novo ciclo de 5 com os restantes do catálogo de 10 e bloqueia só quando todos os 10 acabam', async () => {
    const extraModules = await Promise.all(
      [6, 7, 8, 9, 10].map((order) =>
        ModuleModel.create({
          slug: `mod-${order}`,
          title: `Módulo ${order}`,
          description: `Desc ${order}`,
          order,
          concepts: [{ id: `c-${order}`, name: `Conceito ${order}` }],
        }),
      ),
    );
    const [mod6Id, mod7Id, mod8Id, mod9Id, mod10Id] = extraModules.map((m) => m._id.toString());

    for (const id of [mod2Id, mod3Id, mod4Id, mod5Id]) {
      await progressRepo.markModuleCompleted(userId, id);
    }

    let capturedInput: AdaptTrailAiInput | undefined;
    const nextCycleAi: TrailAdapterAI = {
      adaptTrail: vi.fn().mockImplementation(async (input: AdaptTrailAiInput) => {
        capturedInput = input;
        return {
          title: 'Ciclo Avançado de Projetos',
          description: 'Novos 5 módulos para continuar evoluindo em gestão de projetos.',
          modules: [
            { moduleId: mod6Id, justificativa: 'Consolide fundamentos de escopo e EAP.' },
            { moduleId: mod7Id, justificativa: 'Domine estimativas e caminho crítico.' },
            { moduleId: mod8Id, justificativa: 'Controle mudanças de escopo na execução.' },
            { moduleId: mod9Id, justificativa: 'Eleve a barra de qualidade com CI/CD.' },
            { moduleId: mod10Id, justificativa: 'Transforme aprendizados em melhoria contínua.' },
          ],
        };
      }),
    };

    const service = new AdaptTrailService(
      userRepo,
      trailRepo,
      moduleRepo,
      progressRepo,
      adaptationRepo,
      nextCycleAi,
    );
    const trailService = new TrailService(userRepo, trailRepo, moduleRepo, progressRepo);

    const result = await service.adaptWithAi(
      userId,
      'Concluí os primeiros 5 módulos e quero avançar para execução e qualidade.',
    );

    expect(capturedInput?.remainingModules).toHaveLength(5);
    expect(capturedInput?.completedModules).toHaveLength(5);
    expect(capturedInput?.targetCount).toBe(5);
    expect(result.trail.moduleIds).toEqual([mod6Id, mod7Id, mod8Id, mod9Id, mod10Id]);

    const graph = await trailService.getActiveTrailGraph(userId);
    expect(graph.modules).toHaveLength(TRAIL_MODULES_COUNT);
    expect(graph.modules[0].moduleId).toBe(mod6Id);
    expect(graph.modules[0].status).toBe(ModuleStatus.Desbloqueado);

    // Quando todos os 10 módulos do catálogo forem concluídos, deve retornar ConflictError
    for (const id of [mod6Id, mod7Id, mod8Id, mod9Id, mod10Id]) {
      await progressRepo.markModuleCompleted(userId, id);
    }
    await TrailAdaptationModel.deleteMany({ userId });

    await expect(
      service.adaptWithAi(userId, 'Quero mais módulos após concluir todos os 10.'),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('coloca o módulo de fundamentos (fundamentos-gp) sempre como primeiro mesmo se a IA retorná-lo por último', async () => {
    const fundamentosMod = await ModuleModel.create({
      slug: 'fundamentos-gp',
      title: 'Fundamentos de Gestão de Projetos',
      description: 'Base de gestão de projetos.',
      order: 6,
      concepts: [{ id: 'ciclo-de-vida', name: 'Ciclo de vida do projeto' }],
    });
    const extraMiddleModules = await Promise.all(
      [7, 8, 9].map((order) =>
        ModuleModel.create({
          slug: `mod-${order}`,
          title: `Módulo ${order}`,
          description: `Desc ${order}`,
          order,
          concepts: [{ id: `c-${order}`, name: `Conceito ${order}` }],
        }),
      ),
    );
    const encerramentoMod = await ModuleModel.create({
      slug: 'encerramento-melhoria',
      title: 'Encerramento e Melhoria Contínua',
      description: 'Encerramento de ciclos.',
      order: 10,
      concepts: [{ id: 'post-mortem', name: 'Post-mortem sem culpa' }],
    });

    for (const id of [mod2Id, mod3Id, mod4Id, mod5Id]) {
      await progressRepo.markModuleCompleted(userId, id);
    }

    const fundamentosId = fundamentosMod._id.toString();
    const [mod7Id, mod8Id, mod9Id] = extraMiddleModules.map((m) => m._id.toString());
    const encerramentoId = encerramentoMod._id.toString();

    const aiReturningFundamentosLast: TrailAdapterAI = {
      adaptTrail: vi.fn().mockImplementation(async (input: AdaptTrailAiInput) => {
        const prompt = buildAdaptTrailPrompt(input);
        expect(prompt).toContain('fundamentos-gp');
        expect(prompt).toContain('PRIMEIRO item em "modules"');
        return {
          title: 'Trilha Reordenada com Fundamentos',
          description: 'Mesmo se a IA enviar fundamentos por último, ele sobe para primeiro.',
          modules: [
            { moduleId: encerramentoId, justificativa: 'Encerramento de projetos.' },
            { moduleId: mod9Id, justificativa: 'Qualidade e entrega.' },
            { moduleId: mod8Id, justificativa: 'Execução e controle.' },
            { moduleId: mod7Id, justificativa: 'Planejamento e estimativas.' },
            { moduleId: fundamentosId, justificativa: 'Base de gestão de projetos.' },
          ],
        };
      }),
    };

    const service = new AdaptTrailService(
      userRepo,
      trailRepo,
      moduleRepo,
      progressRepo,
      adaptationRepo,
      aiReturningFundamentosLast,
    );
    const trailService = new TrailService(userRepo, trailRepo, moduleRepo, progressRepo);

    const result = await service.adaptWithAi(
      userId,
      'Quero aprender encerramento, qualidade e fundamentos de gestão de projetos.',
    );

    expect(result.trail.moduleIds).toHaveLength(TRAIL_MODULES_COUNT);
    expect(result.trail.moduleIds).toEqual([
      fundamentosId,
      encerramentoId,
      mod9Id,
      mod8Id,
      mod7Id,
    ]);
    expect(result.trail.firstStep).toBe('Começar por Fundamentos de Gestão de Projetos');

    const graph = await trailService.getActiveTrailGraph(userId);
    expect(graph.modules[0].slug).toBe('fundamentos-gp');
    expect(graph.modules[0].status).toBe(ModuleStatus.Desbloqueado);
    expect(graph.modules[1].slug).toBe('encerramento-melhoria');
    expect(graph.modules[1].status).toBe(ModuleStatus.Bloqueado);
  });
});
