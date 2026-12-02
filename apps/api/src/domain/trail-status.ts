import { ModuleStatus, TRAIL_MODULES_COUNT, type ModuleWithStatus } from '@pegeps/domain';
import type { ModuleEntity } from '../repositories/ModuleRepository.js';

/**
 * Garante a lista fixa de módulos da trilha (até TRAIL_MODULES_COUNT),
 * completando eventuais trilhas legadas parciais com os módulos restantes do catálogo.
 */
export function normalizeTrailModuleIds(
  trailModuleIds: string[],
  orderedCatalogModules: ModuleEntity[],
  targetCount = TRAIL_MODULES_COUNT,
): string[] {
  const catalogIds = new Set(orderedCatalogModules.map((m) => m.id));
  const normalized: string[] = [];
  const seen = new Set<string>();

  for (const id of trailModuleIds) {
    if (catalogIds.has(id) && !seen.has(id)) {
      normalized.push(id);
      seen.add(id);
    }
    if (normalized.length === targetCount) {
      return normalized;
    }
  }

  for (const mod of orderedCatalogModules) {
    if (!seen.has(mod.id)) {
      normalized.push(mod.id);
      seen.add(mod.id);
    }
    if (normalized.length === targetCount) {
      break;
    }
  }

  return normalized;
}

export function deriveModulesWithStatus(
  orderedModuleIds: string[],
  modulesById: Map<string, ModuleEntity>,
  completedModuleIds: string[],
  justificationsByModuleId?: Record<string, string | null>,
): ModuleWithStatus[] {
  const completedSet = new Set(completedModuleIds);
  let unlockedAssigned = false;

  const result: ModuleWithStatus[] = [];

  orderedModuleIds.forEach((moduleId, index) => {
    const mod = modulesById.get(moduleId);
    if (!mod) {
      return;
    }

    let status: ModuleStatus;
    if (completedSet.has(moduleId)) {
      status = ModuleStatus.Concluido;
    } else if (!unlockedAssigned) {
      status = ModuleStatus.Desbloqueado;
      unlockedAssigned = true;
    } else {
      status = ModuleStatus.Bloqueado;
    }

    result.push({
      moduleId: mod.id,
      slug: mod.slug,
      title: mod.title,
      description: mod.description,
      order: index + 1,
      status,
      concepts: mod.concepts,
      justificativa: justificationsByModuleId?.[mod.id] ?? null,
    });
  });

  return result;
}
