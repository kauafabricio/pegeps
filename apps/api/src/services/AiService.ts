import { z } from 'zod';
import { generateGeminiJson } from '../config/gemini.js';
import { TRAIL_MODULES_COUNT } from '../domain/index.js';
import type { ModuleEntity } from '../repositories/ModuleRepository.js';
import type { UserEntity } from '../repositories/UserRepository.js';

export const MAX_JUSTIFICATIVA_LENGTH = 200;
export const DEFAULT_MODULE_JUSTIFICATIVA =
  'Incluímos este módulo para dar base prática aos desafios que você compartilhou.';

export interface AdaptTrailAiInput {
  user: UserEntity;
  context: string;
  remainingModules: ModuleEntity[];
  completedModules?: ModuleEntity[];
  targetCount?: number;
}

export interface AdaptTrailModuleDecision {
  moduleId: string;
  justificativa: string;
}

export interface AdaptTrailAiOutput {
  title: string;
  description: string;
  modules: AdaptTrailModuleDecision[];
}

export interface TrailAdapterAI {
  adaptTrail(input: AdaptTrailAiInput): Promise<AdaptTrailAiOutput>;
}

const rawAiModuleSchema = z.object({
  moduleId: z.string().min(1),
  justificativa: z.unknown().optional(),
});

const rawAiTrailResponseSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(400),
  modules: z.array(rawAiModuleSchema).min(1),
});

export function stripEmojis(text: string): string {
  return text
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([.,!?;:])/g, '$1')
    .trim();
}

function truncateUtf16Safe(text: string, maxLength: number): string {
  const chars = Array.from(text);
  let result = '';
  for (const ch of chars) {
    if (result.length + ch.length > maxLength - 3) {
      break;
    }
    result += ch;
  }
  return `${result.trimEnd()}...`;
}

/**
 * Normaliza e aplica fallback na justificativa retornada pela IA sem interromper a trilha.
 */
export function sanitizeModuleJustificativa(raw: unknown, moduleId: string): string {
  if (typeof raw !== 'string') {
    console.error('[AiService] Justificativa malformada ou ausente para módulo:', {
      moduleId,
      receivedType: typeof raw,
    });
    return DEFAULT_MODULE_JUSTIFICATIVA;
  }

  const normalized = stripEmojis(raw.trim().replace(/\s+/g, ' '));
  if (!normalized) {
    console.error('[AiService] Justificativa vazia retornada pela IA para módulo:', {
      moduleId,
    });
    return DEFAULT_MODULE_JUSTIFICATIVA;
  }

  if (normalized.length > MAX_JUSTIFICATIVA_LENGTH) {
    console.error('[AiService] Justificativa excedeu 200 caracteres para módulo:', {
      moduleId,
      length: normalized.length,
    });
    return truncateUtf16Safe(normalized, MAX_JUSTIFICATION_LENGTH_SAFE);
  }

  return normalized;
}

const MAX_JUSTIFICATION_LENGTH_SAFE = MAX_JUSTIFICATIVA_LENGTH;

export function buildAdaptTrailPrompt(input: AdaptTrailAiInput): string {
  const targetCount =
    input.targetCount ?? Math.min(TRAIL_MODULES_COUNT, input.remainingModules.length);
  const completedModules = input.completedModules ?? [];
  const profileSummary = {
    cargo: input.user.profile.jobTitle ?? 'Não informado',
    estagioStartup: input.user.profile.startupStage ?? 'Não informado',
    estiloEstudo: input.user.profile.learningStyle ?? 'Não informado',
  };

  const catalogPayload = input.remainingModules.map((m) => ({
    id: m.id,
    slug: m.slug,
    title: m.title,
    description: m.description,
    concepts: m.concepts.map((c) => c.name),
  }));

  const completedPayload = completedModules.map((m) => ({
    id: m.id,
    slug: m.slug,
    title: m.title,
  }));

  const selectionRule =
    targetCount === input.remainingModules.length
      ? `2. Em "modules", inclua e ordene TODOS os ${targetCount} módulos listados em "Módulos disponíveis", sem omitir e sem repetir nenhum ID, do mais urgente/relevante para o contexto do usuário até o último (a trilha completa no grafo sempre possui ${TRAIL_MODULES_COUNT} módulos fixos).`
      : `2. Em "modules", selecione EXATAMENTE ${targetCount} módulos dentre os ${input.remainingModules.length} listados em "Módulos disponíveis" (sem ultrapassar ${targetCount}, sem omitir e sem repetir nenhum ID), ordenados do mais urgente/relevante para o contexto do usuário até o último (a trilha completa no grafo sempre possui ${TRAIL_MODULES_COUNT} módulos fixos).`;

  const promptLines = [
    'Você é um especialista em gestão de projetos em startups na plataforma Pegeps.',
    'Sua tarefa é selecionar e ordenar módulos DO CATÁLOGO atual disponível no banco de dados (sem criar novos módulos nem alterar IDs) para atender à realidade e dores do usuário, explicando o porquê de cada escolha.',
    '',
    `Perfil do usuário: ${JSON.stringify(profileSummary)}`,
    `Contexto e dores do usuário: "${input.context}"`,
  ];

  if (completedPayload.length > 0) {
    promptLines.push(
      `Módulos já concluídos pelo usuário (NÃO inclua estes na resposta): ${JSON.stringify(completedPayload)}`,
    );
  }

  promptLines.push(
    '',
    `Módulos disponíveis no banco de dados (NÃO concluídos, total de ${input.remainingModules.length}): ${JSON.stringify(catalogPayload)}`,
    '',
    'Regras estritas:',
    '1. Responda EXCLUSIVAMENTE com JSON válido no formato: {"title": string, "description": string, "modules": [{"moduleId": string, "justificativa": string}]}.',
    selectionRule,
    '3. Escreva "title" (até 80 chars) e "description" (até 250 chars) em português do Brasil, de forma clara e motivadora.',
    '4. Para cada item em "modules", escreva "justificativa" com no máximo 200 caracteres, em 1 a 2 frases, com tom claro, descontraído e sem jargão, personalizada para o contexto e perfil do usuário (nada genérico).',
    '   Exemplo de tom: "Você quer migrar para dados, então começar por SQL te dá a base certa."',
    '5. NÃO use emojis, emoticons ou símbolos decorativos em nenhum campo ("title", "description" ou "justificativa"). Escreva apenas texto puro.',
    '6. REGRA DE ORDEM PEDAGÓGICA: se o módulo de fundamentos ("fundamentos-gp" — Fundamentos de Gestão de Projetos) estiver entre os selecionados, ele DEVE aparecer sempre como o PRIMEIRO item em "modules" (nunca por último). Módulos de encerramento ("encerramento-melhoria") não devem vir antes de fundamentos.',
  );

  return promptLines.join('\n');
}

export class GeminiTrailAdapterAI implements TrailAdapterAI {
  async adaptTrail(input: AdaptTrailAiInput): Promise<AdaptTrailAiOutput> {
    const targetCount = input.targetCount ?? Math.min(TRAIL_MODULES_COUNT, input.remainingModules.length);
    const prompt = buildAdaptTrailPrompt({ ...input, targetCount });
    const remainingIdsSet = new Set(input.remainingModules.map((m) => m.id));

    return generateGeminiJson<AdaptTrailAiOutput>(prompt, (raw) => {
      const parsed = rawAiTrailResponseSchema.parse(raw);
      const seen = new Set<string>();
      const modules: AdaptTrailModuleDecision[] = [];

      for (const item of parsed.modules) {
        if (!remainingIdsSet.has(item.moduleId) || seen.has(item.moduleId)) {
          throw new Error(`ID de módulo inválido retornado pela IA: ${item.moduleId}`);
        }
        seen.add(item.moduleId);
        modules.push({
          moduleId: item.moduleId,
          justificativa: sanitizeModuleJustificativa(item.justificativa, item.moduleId),
        });
      }

      if (modules.length !== targetCount) {
        throw new Error(
          `A IA deve selecionar exatamente ${targetCount} módulo(s) dentre os disponíveis (recebido: ${modules.length}).`,
        );
      }

      return {
        title: stripEmojis(parsed.title) || 'Trilha personalizada',
        description:
          stripEmojis(parsed.description) ||
          'Sequência de módulos adaptada para o seu momento atual.',
        modules,
      };
    });
  }
}
