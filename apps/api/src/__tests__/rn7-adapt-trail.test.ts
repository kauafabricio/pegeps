import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { TRAIL_MODULES_COUNT, TrailKind } from '../domain/index.js';
import { BadGatewayError, TooManyRequestsError } from '../errors/AppError.js';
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
  DEFAULT_MODULE_JUSTIFICATIVA,
  MAX_JUSTIFICATIVA_LENGTH,
  sanitizeModuleJustificativa,
  stripEmojis,
  type TrailAdapterAI,
} from '../services/AiService.js';
import { TrailService } from '../services/TrailService.js';
import { clearTestDb, connectTestDb, disconnectTestDb } from './setup-db.js';

describe('RN7 — Adaptação de trilha com IA (cooldown 15d, validação, falha não consome)', () => {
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

  it('falha da IA (ID inválido ou omissão de módulos) não consome o limite de 15 dias', async () => {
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

  it('cria trilha customizada fixa com 5 módulos e justificativa por módulo, preserva concluídos e aplica cooldown de 15 dias', async () => {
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
    expect(status.daysRemaining).toBeGreaterThan(0);

    await expect(service.adaptWithAi(userId, 'Nova tentativa imediata.')).rejects.toBeInstanceOf(
      TooManyRequestsError,
    );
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
});
