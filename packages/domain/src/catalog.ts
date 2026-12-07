import type { CatalogModule } from './types.js';

export const CATALOG_MODULES: CatalogModule[] = [
  {
    slug: 'estrategia-discovery',
    title: 'Estratégia e Discovery',
    description:
      'Aprenda a validar hipóteses, definir MVPs e medir o ajuste produto-mercado com OKRs.',
    order: 1,
    concepts: [
      { id: 'validacao-hipoteses', name: 'Validação de hipóteses' },
      { id: 'mvp', name: 'MVP' },
      { id: 'product-market-fit', name: 'Product-market fit' },
      { id: 'okrs', name: 'OKRs' },
    ],
  },
  {
    slug: 'metodologias',
    title: 'Metodologias Ágeis',
    description: 'Domine Scrum, Kanban, Lean Startup e Shape Up na prática.',
    order: 2,
    concepts: [
      { id: 'scrum', name: 'Scrum' },
      { id: 'kanban', name: 'Kanban' },
      { id: 'lean-startup', name: 'Lean Startup' },
      { id: 'shape-up', name: 'Shape Up' },
    ],
  },
  {
    slug: 'priorizacao-roadmap',
    title: 'Priorização e Roadmap',
    description: 'Use RICE, MoSCoW e construa backlogs e roadmaps que comunicam estratégia.',
    order: 3,
    concepts: [
      { id: 'rice', name: 'RICE' },
      { id: 'moscow', name: 'MoSCoW' },
      { id: 'backlog', name: 'Backlog' },
      { id: 'roadmap', name: 'Roadmap' },
    ],
  },
  {
    slug: 'pessoas-cultura',
    title: 'Pessoas e Cultura',
    description: 'Construa times de alta performance com feedback, rituais e comunicação assíncrona.',
    order: 4,
    concepts: [
      { id: 'feedback', name: 'Feedback' },
      { id: 'rituais', name: 'Rituais' },
      { id: 'comunicacao-assincrona', name: 'Comunicação assíncrona' },
    ],
  },
  {
    slug: 'metricas-riscos',
    title: 'Métricas e Riscos',
    description: 'Defina sua North Star Metric, controle burn rate, velocity e gerencie riscos.',
    order: 5,
    concepts: [
      { id: 'north-star', name: 'North Star' },
      { id: 'burn-rate', name: 'Burn rate' },
      { id: 'velocity', name: 'Velocity' },
      { id: 'gestao-riscos', name: 'Gestão de riscos' },
    ],
  },
  {
    slug: 'fundamentos-gp',
    title: 'Fundamentos de Gestão de Projetos',
    description:
      'Entenda o ciclo de vida de um projeto, defina o escopo com EAP, mapeie stakeholders e formalize o início com o termo de abertura.',
    order: 6,
    concepts: [
      { id: 'ciclo-de-vida', name: 'Ciclo de vida do projeto' },
      { id: 'escopo-eap', name: 'Escopo e EAP' },
      { id: 'stakeholders', name: 'Stakeholders' },
      { id: 'termo-abertura', name: 'Termo de abertura' },
    ],
  },
  {
    slug: 'planejamento-estimativas',
    title: 'Planejamento e Estimativas',
    description:
      'Estime esforço com story points e planning poker, monte cronogramas com caminho crítico e controle o orçamento do projeto.',
    order: 7,
    concepts: [
      { id: 'estimativas', name: 'Estimativas ágeis' },
      { id: 'cronograma', name: 'Cronograma e caminho crítico' },
      { id: 'orcamento', name: 'Orçamento e custos' },
    ],
  },
  {
    slug: 'execucao-controle',
    title: 'Execução e Controle',
    description:
      'Escolha ferramentas de gestão, controle mudanças de escopo e mantenha stakeholders informados com relatórios de status.',
    order: 8,
    concepts: [
      { id: 'ferramentas-gp', name: 'Ferramentas de gestão de projetos' },
      { id: 'controle-mudancas', name: 'Controle de mudanças e scope creep' },
      { id: 'relatorios-status', name: 'Relatórios de status' },
    ],
  },
  {
    slug: 'qualidade-entrega',
    title: 'Qualidade e Entrega',
    description:
      'Defina o que é "pronto", automatize entregas com CI/CD, gerencie dívida técnica e adote revisão de código no time.',
    order: 9,
    concepts: [
      { id: 'definition-of-done', name: 'Definition of Done' },
      { id: 'ci-cd', name: 'CI/CD' },
      { id: 'divida-tecnica', name: 'Dívida técnica' },
      { id: 'code-review', name: 'Code review' },
    ],
  },
  {
    slug: 'encerramento-melhoria',
    title: 'Encerramento e Melhoria Contínua',
    description:
      'Encerre ciclos aprendendo com eles: lições aprendidas, post-mortem sem culpa, gestão do conhecimento e a decisão de pivotar.',
    order: 10,
    concepts: [
      { id: 'licoes-aprendidas', name: 'Lições aprendidas' },
      { id: 'post-mortem', name: 'Post-mortem sem culpa' },
      { id: 'gestao-conhecimento', name: 'Gestão do conhecimento' },
      { id: 'pivot', name: 'Pivotar ou persistir' },
    ],
  },
];

/** Slug da trilha padrão (ordem natural do catálogo). */
export const DEFAULT_TRAIL_SLUG = 'comece-pelos-fundamentos';

/** Quantidade fixa de módulos por trilha e no grafo de conhecimento. */
export const TRAIL_MODULES_COUNT = 5;

/** Conceitos avaliados no diagnóstico inicial (RN2). */
export const DIAGNOSTIC_CONCEPT_IDS = ['mvp', 'validacao-hipoteses', 'rice'] as const;

export type DiagnosticConceptId = (typeof DIAGNOSTIC_CONCEPT_IDS)[number];

/** Módulos introdutórios/de fundamentos que devem vir sempre em primeiro lugar na sequência. */
export const FOUNDATION_MODULE_SLUGS = ['fundamentos-gp'] as const;
