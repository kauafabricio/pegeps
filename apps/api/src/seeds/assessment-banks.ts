import { ASSESSMENT_QUESTIONS_COUNT } from '../domain/index.js';
import type { AssessmentQuestionDoc, AssessmentVariantDoc } from '../models/AssessmentBank.js';

type PoolQuestion = Omit<AssessmentQuestionDoc, 'id'>;

const QUESTION_POOLS_BY_SLUG: Record<string, PoolQuestion[]> = {
  'estrategia-discovery': [
    {
      conceptId: 'validacao-hipoteses',
      statement: 'Qual a melhor forma de estruturar uma hipótese antes de iniciar um experimento?',
      options: [
        { id: 'a', text: 'Definir público-alvo, comportamento esperado e critério objetivo de sucesso.' },
        { id: 'b', text: 'Listar todas as telas desejadas pelo time de engenharia.' },
        { id: 'c', text: 'Escolher a métrica mais favorável após ver os resultados.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Uma hipótese testável declara quem fará o quê e qual métrica mínima valida a suposição antes do teste.',
    },
    {
      conceptId: 'validacao-hipoteses',
      statement: 'Em entrevistas no estilo "The Mom Test", que pergunta gera evidência confiável?',
      options: [
        { id: 'a', text: 'Você pagaria R$ 50 por um app assim?' },
        { id: 'b', text: 'Qual foi a última vez que esse problema aconteceu e como você resolveu?' },
        { id: 'c', text: 'Você achou nossa ideia inovadora?' },
      ],
      correctOptionId: 'b',
      explanation:
        'Perguntar sobre comportamentos passados concretos evita elogios vazios e opiniões hipotéticas.',
    },
    {
      conceptId: 'validacao-hipoteses',
      statement: 'Para que serve a Matriz CSD no início de um projeto de startup?',
      options: [
        { id: 'a', text: 'Separar certezas, suposições e dúvidas para priorizar o que testar primeiro.' },
        { id: 'b', text: 'Substituir o contrato social entre os sócios.' },
        { id: 'c', text: 'Estimar o custo exato de infraestrutura em 5 anos.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A Matriz CSD expõe suposições arriscadas que precisam de validação antes de grandes investimentos.',
    },
    {
      conceptId: 'mvp',
      statement: 'Um MVP do tipo "Concierge" consiste em:',
      options: [
        { id: 'a', text: 'Entregar o valor manualmente ao cliente antes de automatizar com software.' },
        { id: 'b', text: 'Lançar um aplicativo completo com 100% das integrações.' },
        { id: 'c', text: 'Fazer apenas uma apresentação em slides sem contato com clientes.' },
      ],
      correctOptionId: 'a',
      explanation:
        'No MVP Concierge o serviço é operado manualmente para aprender sobre a dor real com custo mínimo.',
    },
    {
      conceptId: 'mvp',
      statement: 'Qual é o maior risco ao construir um MVP com excesso de funcionalidades?',
      options: [
        { id: 'a', text: 'Demorar para aprender e gastar recursos em algo que o cliente não valoriza.' },
        { id: 'b', text: 'Ter poucos usuários interessados em novidades.' },
        { id: 'c', text: 'Impedir o uso de testes automatizados no futuro.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O propósito do MVP é maximizar o aprendizado validado por unidade de esforço.',
    },
    {
      conceptId: 'mvp',
      statement: 'Quando um MVP "Mágico de Oz" é mais indicado?',
      options: [
        { id: 'a', text: 'Quando o cliente interage com uma interface simples, mas os bastidores são manuais.' },
        { id: 'b', text: 'Quando o produto já tem milhões de usuários ativos.' },
        { id: 'c', text: 'Quando não existe nenhuma hipótese para testar.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O Mágico de Oz simula automação na ponta enquanto humanos executam o processamento por trás.',
    },
    {
      conceptId: 'product-market-fit',
      statement: 'Segundo o teste de Sean Ellis, qual sinal indica proximidade de Product-Market Fit?',
      options: [
        { id: 'a', text: 'Pelo menos 40% dos usuários ficariam "muito desapontados" se o produto sumisse.' },
        { id: 'b', text: 'A empresa atingiu 10 mil seguidores em redes sociais.' },
        { id: 'c', text: 'O time de desenvolvimento zerou o backlog de bugs.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A pesquisa de Sean Ellis mede dependência real de valor percebido pelos usuários ativos.',
    },
    {
      conceptId: 'product-market-fit',
      statement: 'Qual comportamento na retenção por coorte costuma evidenciar Product-Market Fit?',
      options: [
        { id: 'a', text: 'A curva de retenção estabiliza em um patamar paralelo ao eixo X ao longo do tempo.' },
        { id: 'b', text: 'Todos os usuários cancelam após o primeiro dia de uso.' },
        { id: 'c', text: 'Apenas o tráfego pago cresce enquanto a retenção cai a zero.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Quando a curva achata acima de zero, um grupo consistente continua extraindo valor recorrente.',
    },
    {
      conceptId: 'product-market-fit',
      statement: 'Por que escalar marketing antes de atingir Product-Market Fit é perigoso?',
      options: [
        { id: 'a', text: 'Aumenta o gasto de aquisição para trazer clientes que logo abandonam o produto.' },
        { id: 'b', text: 'Reduz o valor das ações no primeiro dia.' },
        { id: 'c', text: 'Proíbe a equipe de fazer novas entrevistas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Escalar sem retenção é colocar água em um balde furado, queimando caixa rapidamente.',
    },
    {
      conceptId: 'okrs',
      statement: 'Qual característica diferencia um bom Key Result (KR) de uma simples tarefa?',
      options: [
        { id: 'a', text: 'Mede uma mudança de resultado/comportamento, não apenas a entrega de uma feature.' },
        { id: 'b', text: 'Descreve quantas horas o time trabalhou na semana.' },
        { id: 'c', text: 'Não possui número nem prazo definido.' },
      ],
      correctOptionId: 'a',
      explanation:
        'KRs focam em impacto mensurável (outcome), enquanto tarefas são meios (outputs) para atingi-lo.',
    },
    {
      conceptId: 'okrs',
      statement: 'Qual é o papel do "Objective" (Objetivo) dentro de um framework OKR?',
      options: [
        { id: 'a', text: 'Dar direção qualitativa, clara e inspiradora para o ciclo.' },
        { id: 'b', text: 'Substituir a folha de ponto da equipe.' },
        { id: 'c', text: 'Listar cada bug técnico do repositório.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O Objetivo responde "onde queremos chegar" de forma memorável e alinhada à estratégia.',
    },
    {
      conceptId: 'okrs',
      statement: 'Com que frequência uma startup deve fazer check-in dos seus OKRs?',
      options: [
        { id: 'a', text: 'Semanal ou quinzenalmente, para ajustar rotas antes do fim do ciclo.' },
        { id: 'b', text: 'Apenas no último dia do ano fiscal.' },
        { id: 'c', text: 'Somente quando um investidor pedir.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Check-ins curtos e frequentes mantêm o foco e permitem corrigir experimentos que não estão funcionando.',
    },
    {
      conceptId: 'validacao-hipoteses',
      statement: 'Se um experimento falha em atingir o critério de sucesso definido antes do teste, o time deve:',
      options: [
        { id: 'a', text: 'Registrar o aprendizado e decidir entre pivotar a abordagem ou ajustar a hipótese.' },
        { id: 'b', text: 'Mudar o critério de sucesso para parecer que o teste deu certo.' },
        { id: 'c', text: 'Ignorar os dados e seguir o plano original sem alterações.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Manter o critério pré-combinado garante honestidade intelectual e aprendizado real.',
    },
    {
      conceptId: 'mvp',
      statement: 'Qual exemplo representa melhor um MVP para validar demanda por um curso online?',
      options: [
        { id: 'a', text: 'Publicar uma landing page com proposta clara e botão de pré-matrícula.' },
        { id: 'b', text: 'Alugar um estúdio e gravar 40 aulas em 4K antes de falar com alunos.' },
        { id: 'c', text: 'Desenvolver uma rede social própria para os futuros alunos.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Uma landing page com intenção real de compra valida interesse antes do custo de produção.',
    },
  ],

  metodologias: [
    {
      conceptId: 'scrum',
      statement: 'No Scrum, quem é responsável por maximizar o valor do produto e ordenar o Product Backlog?',
      options: [
        { id: 'a', text: 'Product Owner (PO).' },
        { id: 'b', text: 'Scrum Master.' },
        { id: 'c', text: 'Stakeholder externo.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O Product Owner gerencia o Product Backlog garantindo que o time trabalhe no que gera mais valor.',
    },
    {
      conceptId: 'scrum',
      statement: 'Qual é o objetivo principal da Sprint Review no Scrum?',
      options: [
        { id: 'a', text: 'Inspecionar o incremento entregue com stakeholders e adaptar o backlog.' },
        { id: 'b', text: 'Avaliar individualmente o desempenho salarial dos desenvolvedores.' },
        { id: 'c', text: 'Planejar o orçamento anual da empresa.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A Sprint Review foca no produto funcionando e no feedback real para os próximos passos.',
    },
    {
      conceptId: 'scrum',
      statement: 'Qual o papel da Sprint Retrospective?',
      options: [
        { id: 'a', text: 'O time inspeciona como trabalhou junto e define melhorias de processo.' },
        { id: 'b', text: 'Apresentar slides comerciais para novos investidores.' },
        { id: 'c', text: 'Escrever especificações detalhadas de banco de dados.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A Retrospectiva promove melhoria contínua nas práticas, ferramentas e colaboração do time.',
    },
    {
      conceptId: 'kanban',
      statement: 'Por que o Kanban recomenda limitar o Trabalho em Progresso (WIP)?',
      options: [
        { id: 'a', text: 'Para reduzir troca de contexto, expor gargalos e acelerar a conclusão das tarefas.' },
        { id: 'b', text: 'Para impedir que novas ideias entrem no backlog.' },
        { id: 'c', text: 'Para eliminar a necessidade de comunicação entre membros.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Limitar o WIP faz o time terminar itens iniciados antes de puxar novos, reduzindo o lead time.',
    },
    {
      conceptId: 'kanban',
      statement: 'Em um quadro Kanban, o que significa "puxar trabalho"?',
      options: [
        { id: 'a', text: 'Um membro só inicia um novo item quando há capacidade disponível na coluna seguinte.' },
        { id: 'b', text: 'A liderança empurra todas as demandas urgentes simultaneamente.' },
        { id: 'c', text: 'Mover todos os cartões para "Concluído" na sexta-feira.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Sistemas puxados evitam sobrecarga e mantêm o fluxo contínuo e previsível.',
    },
    {
      conceptId: 'kanban',
      statement: 'Quando o Kanban costuma ser mais vantajoso que Sprints fixas de Scrum?',
      options: [
        { id: 'a', text: 'Em fluxos com demandas imprevisíveis e prioridade que muda continuamente, como suporte ou operação.' },
        { id: 'b', text: 'Quando a equipe nunca quer visualizar o status das tarefas.' },
        { id: 'c', text: 'Apenas quando o time tem mais de 500 pessoas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O fluxo contínuo do Kanban lida muito bem com entradas frequentes sem quebrar o planejamento de uma sprint.',
    },
    {
      conceptId: 'lean-startup',
      statement: 'Qual é a sequência correta do ciclo central da Startup Enxuta (Lean Startup)?',
      options: [
        { id: 'a', text: 'Construir → Medir → Aprender.' },
        { id: 'b', text: 'Vender → Contratar → Planejar.' },
        { id: 'c', text: 'Escalar → Documentar → Testar.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O ciclo Construir-Medir-Aprender busca minimizar o tempo total de iteração até validar valor.',
    },
    {
      conceptId: 'lean-startup',
      statement: 'No Lean Startup, o que caracteriza um "pivô"?',
      options: [
        { id: 'a', text: 'Uma mudança estruturada de estratégia mantendo o aprendizado conquistado, sem abandonar a visão.' },
        { id: 'b', text: 'Desistir da startup e fechar a empresa.' },
        { id: 'c', text: 'Trocar apenas a cor dos botões do site.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Pivotar é mudar uma hipótese fundamental (público, canal, modelo) com base em evidências.',
    },
    {
      conceptId: 'lean-startup',
      statement: 'Qual tipo de métrica o Lean Startup recomenda evitar por gerar falsa sensação de progresso?',
      options: [
        { id: 'a', text: 'Métricas de vaidade (ex.: total acumulado de cadastros sem medir uso ativo).' },
        { id: 'b', text: 'Métricas acionáveis de coorte e retenção.' },
        { id: 'c', text: 'Taxa de conversão por experimento.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Métricas de vaidade sempre sobem, mas não orientam decisões sobre valor entregue.',
    },
    {
      conceptId: 'shape-up',
      statement: 'No Shape Up, o que significa trabalhar com "Apetite" (Appetite) em vez de estimativa tradicional?',
      options: [
        { id: 'a', text: 'Definir quanto tempo o problema merece (ex.: 2 ou 6 semanas) e moldar a solução para caber nele.' },
        { id: 'b', text: 'Perguntar quantas horas uma lista fixa vai levar e aceitar qualquer atraso.' },
        { id: 'c', text: 'Cortar a qualidade dos testes para entregar mais rápido.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Tempo fixo e escopo variável protegem a equipe de projetos intermináveis.',
    },
    {
      conceptId: 'shape-up',
      statement: 'Para que serve o período de "Cooldown" entre ciclos no Shape Up?',
      options: [
        { id: 'a', text: 'Resolver pequenos bugs, explorar ideias e preparar apostas do próximo ciclo sem pressão de entrega.' },
        { id: 'b', text: 'Pausar completamente o produto fora do ar por duas semanas.' },
        { id: 'c', text: 'Realizar reuniões diárias de 3 horas com todos os setores.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O cooldown dá fôlego técnico e espaço para moldar (shaping) os próximos desafios.',
    },
    {
      conceptId: 'shape-up',
      statement: 'No Shape Up, o que acontece na "Betting Table" (Mesa de Apostas)?',
      options: [
        { id: 'a', text: 'Decide-se em quais pitches moldados o time vai apostar para o próximo ciclo.' },
        { id: 'b', text: 'Estima-se em minutos todas as subtarefas de programação.' },
        { id: 'c', text: 'Sorteia-se aleatoriamente o próximo projeto.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Em vez de manter um backlog infinito, os decisores avaliam pitches prontos e apostam nos mais estratégicos.',
    },
    {
      conceptId: 'scrum',
      statement: 'Qual a duração recomendada da Daily Scrum e qual seu foco?',
      options: [
        { id: 'a', text: 'Até 15 minutos, para o time sincronizar progresso rumo à meta da Sprint e expor impedimentos.' },
        { id: 'b', text: 'Uma hora de prestação de contas detalhada para a diretoria.' },
        { id: 'c', text: 'Duas horas para debater arquitetura de todo o semestre.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A Daily é um alinhamento rápido entre pares para adaptar o plano do dia.',
    },
    {
      conceptId: 'kanban',
      statement: 'O que representa o "Lead Time" em um fluxo Kanban?',
      options: [
        { id: 'a', text: 'O tempo total desde a solicitação do item até sua entrega ao cliente.' },
        { id: 'b', text: 'A quantidade de reuniões feitas no mês.' },
        { id: 'c', text: 'O número de pessoas no time de vendas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Lead Time mede a velocidade percebida pelo cliente do pedido até a entrega.',
    },
  ],

  'priorizacao-roadmap': [
    {
      conceptId: 'rice',
      statement: 'Na fórmula do RICE, quais quatro fatores compõem a pontuação de uma iniciativa?',
      options: [
        { id: 'a', text: 'Reach (Alcance), Impact (Impacto), Confidence (Confiança) e Effort (Esforço).' },
        { id: 'b', text: 'Risk (Risco), Income (Receita), Cost (Custo) e Energy (Energia).' },
        { id: 'c', text: 'Revenue, Ideas, Complexity e Execution.' },
      ],
      correctOptionId: 'a',
      explanation:
        'RICE calcula (Reach × Impact × Confidence) / Effort para comparar iniciativas objetivamente.',
    },
    {
      conceptId: 'rice',
      statement: 'Por que o fator "Confidence" (Confiança) é crucial no método RICE?',
      options: [
        { id: 'a', text: 'Reduz o peso de ideias baseadas apenas em achismo sem dados de suporte.' },
        { id: 'b', text: 'Garante que ideias da diretoria sempre fiquem em primeiro lugar.' },
        { id: 'c', text: 'Substitui a necessidade de estimar o esforço.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A confiança penaliza suposições sem evidências e valoriza decisões respaldadas por pesquisa ou métricas.',
    },
    {
      conceptId: 'rice',
      statement: 'Duas iniciativas têm o mesmo Alcance, Impacto e Confiança, mas A exige 1 pessoa-mês e B exige 4 pessoas-mês. Qual vence no RICE?',
      options: [
        { id: 'a', text: 'Iniciativa A, pois entrega o mesmo resultado com um quarto do esforço.' },
        { id: 'b', text: 'Iniciativa B, pois projetos maiores têm prioridade.' },
        { id: 'c', text: 'Ambas empatam porque o esforço não entra no cálculo.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Como o esforço fica no denominador da fórmula RICE, menor esforço eleva a pontuação.',
    },
    {
      conceptId: 'moscow',
      statement: 'O que significam as categorias do método MoSCoW?',
      options: [
        { id: 'a', text: 'Must have, Should have, Could have e Won’t have (this time).' },
        { id: 'b', text: 'Most, Some, Common e Weak.' },
        { id: 'c', text: 'Monthly, Sprint, Cycle e Weekly.' },
      ],
      correctOptionId: 'a',
      explanation:
        'MoSCoW cria acordos claros sobre o que é indispensável versus o que fica fora do ciclo atual.',
    },
    {
      conceptId: 'moscow',
      statement: 'Qual erro comum destrói a eficácia da priorização MoSCoW?',
      options: [
        { id: 'a', text: 'Classificar quase todos os itens como "Must have".' },
        { id: 'b', text: 'Deixar explícito o que ficou em "Won’t have" neste ciclo.' },
        { id: 'c', text: 'Revisar as prioridades com clientes e engenharia.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Se tudo é "Must have", não há negociação de escopo quando surgem imprevistos.',
    },
    {
      conceptId: 'moscow',
      statement: 'Por que explicitar o grupo "Won’t have" no MoSCoW ajuda o time?',
      options: [
        { id: 'a', text: 'Alinha expectativas dizendo claramente o que NÃO será feito agora.' },
        { id: 'b', text: 'Apaga definitivamente ideias boas para sempre.' },
        { id: 'c', text: 'Impede a criação de novos testes.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Dizer não com clareza protege o foco do ciclo vigente sem descartar ideias futuras.',
    },
    {
      conceptId: 'backlog',
      statement: 'O que significa dizer que um Product Backlog é um "artefato vivo"?',
      options: [
        { id: 'a', text: 'Ele evolui continuamente conforme novos aprendizados, feedbacks e mudanças de contexto.' },
        { id: 'b', text: 'Ele é congelado no dia 1 e nunca pode ser alterado.' },
        { id: 'c', text: 'Qualquer pessoa pode inserir tarefas direto na sprint em andamento sem critério.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Backlogs de startups se adaptam às evidências do mercado; itens velhos sem valor devem ser arquivados.',
    },
    {
      conceptId: 'backlog',
      statement: 'No critério DEEP para um bom backlog, os itens do topo devem ser:',
      options: [
        { id: 'a', text: 'Mais detalhados e bem entendidos do que os itens distantes na fila.' },
        { id: 'b', text: 'Deixados vagos enquanto os do fim do ano são super detalhados.' },
        { id: 'c', text: 'Ordenados exclusivamente por ordem alfabética.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Detalhar apenas o horizonte próximo evita desperdício de especificação caso prioridades mudem.',
    },
    {
      conceptId: 'backlog',
      statement: 'Qual a vantagem de escrever itens de backlog orientados ao problema do usuário?',
      options: [
        { id: 'a', text: 'Permite que design e engenharia encontrem a solução mais simples para gerar o impacto.' },
        { id: 'b', text: 'Obriga o time a copiar exatamente o código de um concorrente.' },
        { id: 'c', text: 'Elimina a necessidade de testes de usabilidade.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Focar no problema e critério de valor abre espaço para soluções mais inteligentes e rápidas.',
    },
    {
      conceptId: 'roadmap',
      statement: 'Por que o formato de roadmap "Now / Next / Later" funciona tão bem em startups?',
      options: [
        { id: 'a', text: 'Comunica prioridades estratégicas por horizonte sem prometer datas rígidas para incertezas distantes.' },
        { id: 'b', text: 'Prevê cada hora de trabalho dos próximos 36 meses.' },
        { id: 'c', text: 'Esconde os planos da própria equipe.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Now/Next/Later equilibra clareza estratégica com flexibilidade diante do aprendizado rápido.',
    },
    {
      conceptId: 'roadmap',
      statement: 'Qual é a principal diferença entre um Roadmap orientado a resultados (Outcomes) e um roadmap de entregas (Features)?',
      options: [
        { id: 'a', text: 'O roadmap de resultados foca nos problemas e métricas que queremos mover, não só em datas de telas.' },
        { id: 'b', text: 'O roadmap de resultados não tem relação com clientes.' },
        { id: 'c', text: 'Não há diferença prática entre os dois.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Roadmaps baseados em outcomes permitem adaptar a solução caso uma feature inicial não traga o efeito esperado.',
    },
    {
      conceptId: 'rice',
      statement: 'Ao comparar pedidos de clientes usando RICE, quando vale dar peso extra a uma solicitação?',
      options: [
        { id: 'a', text: 'Quando dados mostram alto alcance e impacto no objetivo estratégico atual.' },
        { id: 'b', text: 'Sempre que o pedido vier em letras maiúsculas.' },
        { id: 'c', text: 'Apenas quando o esforço for o maior possível.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Priorização saudável combina evidência de impacto com alinhamento ao objetivo do momento.',
    },
    {
      conceptId: 'roadmap',
      statement: 'Quem deve compreender o roadmap do produto em uma startup?',
      options: [
        { id: 'a', text: 'Produto, engenharia, vendas, suporte e liderança, cada um no nível adequado.' },
        { id: 'b', text: 'Apenas o CEO em uma planilha secreta.' },
        { id: 'c', text: 'Somente estagiários recém-chegados.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O roadmap é uma ferramenta de alinhamento coletivo sobre direção e prioridades.',
    },
    {
      conceptId: 'backlog',
      statement: 'O que fazer com dezenas de ideias antigas paradas há mais de 6 meses no backlog?',
      options: [
        { id: 'a', text: 'Arquivar ou limpar periodicamente para manter o backlog focado e gerenciável.' },
        { id: 'b', text: 'Deixar todas marcadas como urgentes para não perder nenhuma.' },
        { id: 'c', text: 'Parar todo desenvolvimento atual até executar todas elas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Se um problema for realmente importante, ele voltará a aparecer com evidências atualizadas.',
    },
  ],

  'pessoas-cultura': [
    {
      conceptId: 'feedback',
      statement: 'No modelo SBI de feedback, o que a sigla representa?',
      options: [
        { id: 'a', text: 'Situação, Comportamento observado e Impacto gerado.' },
        { id: 'b', text: 'Salário, Bônus e Indicadores.' },
        { id: 'c', text: 'Sistema, Backlog e Integração.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O modelo SBI evita julgamentos pessoais ao descrever fatos concretos e seus efeitos.',
    },
    {
      conceptId: 'feedback',
      statement: 'Qual prática torna o feedback construtivo mais fácil de ser aceito e aplicado?',
      options: [
        { id: 'a', text: 'Dar o feedback logo após o ocorrido, em conversa privada e focada em fatos.' },
        { id: 'b', text: 'Acumular críticas por meses e expor na reunião geral.' },
        { id: 'c', text: 'Falar sobre traços de personalidade em vez de ações.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Feedback oportuno, específico e respeitoso constrói confiança e acelera desenvolvimento.',
    },
    {
      conceptId: 'feedback',
      statement: 'O que significa "segurança psicológica" em um time de startup?',
      options: [
        { id: 'a', text: 'Ambiente onde pessoas podem expor erros, dúvidas e discordâncias sem medo de punição.' },
        { id: 'b', text: 'Ausência total de metas e cobranças de resultado.' },
        { id: 'c', text: 'Proibição de discordar da liderança em qualquer reunião.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Times com segurança psicológica identificam riscos e falhas mais cedo, inovando melhor.',
    },
    {
      conceptId: 'feedback',
      statement: 'Para que serve uma reunião 1:1 (One-on-One) bem conduzida?',
      options: [
        { id: 'a', text: 'Alinhar carreira, bloqueios, bem-estar e trocar feedback bidirecional.' },
        { id: 'b', text: 'Ler em voz alta a lista de tarefas do Jira.' },
        { id: 'c', text: 'Substituir toda documentação técnica do projeto.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A 1:1 é o espaço do liderado para conversar sobre desenvolvimento, contexto e apoio necessário.',
    },
    {
      conceptId: 'rituais',
      statement: 'Qual sinal indica que os rituais do time estão atrapalhando em vez de ajudar?',
      options: [
        { id: 'a', text: 'Reuniões sem pauta clara onde ninguém sai com decisão ou próximo passo.' },
        { id: 'b', text: 'Encontros curtos que começam e terminam no horário combinado.' },
        { id: 'c', text: 'Check-ins semanais que destravam dependências entre áreas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Todo ritual precisa ter propósito claro, participantes necessários e decisões registradas.',
    },
    {
      conceptId: 'rituais',
      statement: 'Em uma Retrospectiva, qual atitude gera planos de ação reais?',
      options: [
        { id: 'a', text: 'Escolher 1 ou 2 ações concretas com responsável e prazo para o próximo ciclo.' },
        { id: 'b', text: 'Listar 20 problemas sem definir quem fará nada.' },
        { id: 'c', text: 'Buscar culpados individuais pelos erros do sistema.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Poucas ações com dono claro têm muito mais chance de mudar a rotina do time.',
    },
    {
      conceptId: 'rituais',
      statement: 'Qual o objetivo de uma cerimônia de Demo / Showcase semanal em startups?',
      options: [
        { id: 'a', text: 'Celebrar avanços reais, dar visibilidade entre áreas e colher feedback rápido.' },
        { id: 'b', text: 'Cobrar horas extras da equipe de produto.' },
        { id: 'c', text: 'Apresentar apenas tarefas que ainda nem começaram.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Mostrar trabalho real funcionando conecta engenharia, produto e negócios.',
    },
    {
      conceptId: 'rituais',
      statement: 'Como evitar que rituais ocupem o dia inteiro de quem executa (Maker Schedule)?',
      options: [
        { id: 'a', text: 'Agrupar reuniões em blocos definidos e preservar janelas longas de foco sem interrupções.' },
        { id: 'b', text: 'Espalhar reuniões de 30 minutos a cada hora do dia.' },
        { id: 'c', text: 'Convidar toda a empresa para toda conversa operacional.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Blocos de trabalho profundo são essenciais para produtividade criativa e técnica.',
    },
    {
      conceptId: 'comunicacao-assincrona',
      statement: 'Qual é a principal vantagem da comunicação assíncrona bem estruturada?',
      options: [
        { id: 'a', text: 'Preservar o foco profundo, incluir pessoas em horários diferentes e gerar histórico pesquisável.' },
        { id: 'b', text: 'Eliminar completamente conversas síncronas mesmo em crises graves.' },
        { id: 'c', text: 'Mandar mensagens fragmentadas como "oi" e esperar resposta imediata.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Comunicação assíncrona dá autonomia e registra decisões para quem não estava online na hora.',
    },
    {
      conceptId: 'comunicacao-assincrona',
      statement: 'Ao enviar uma atualização assíncrona de projeto, o que não pode faltar?',
      options: [
        { id: 'a', text: 'Contexto resumido, o que foi decidido/feito, bloqueios e qual ação se espera de quem lê.' },
        { id: 'b', text: 'Apenas "depois conversamos na call".' },
        { id: 'c', text: 'Um texto longo sem título nem conclusão.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Mensagens completas em um único envio reduzem idas e vindas desnecessárias.',
    },
    {
      conceptId: 'comunicacao-assincrona',
      statement: 'Quando uma conversa assíncrona deve migrar imediatamente para uma chamada síncrona?',
      options: [
        { id: 'a', text: 'Em alinhamentos emocionais sensíveis, conflitos ou discussões que já passaram de 3 idas e vindas sem acordo.' },
        { id: 'b', text: 'Para avisar que uma tarefa simples foi movida no quadro.' },
        { id: 'c', text: 'Sempre que alguém quiser compartilhar um link de artigo.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Saber alternar entre síncrono e assíncrono evita ruídos emocionais e reuniões inúteis.',
    },
    {
      conceptId: 'comunicacao-assincrona',
      statement: 'Por que documentar decisões tomadas em reuniões em um canal público/wiki é vital em startups?',
      options: [
        { id: 'a', text: 'Evita retrabalho, facilita onboarding de novos membros e mantém transparência.' },
        { id: 'b', text: 'Apenas para aumentar o número de arquivos no Drive.' },
        { id: 'c', text: 'Para substituir o código-fonte do produto.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Sem registro escrito, startups perdem memória organizacional conforme o time cresce.',
    },
    {
      conceptId: 'feedback',
      statement: 'O feedback positivo (reconhecimento) deve ser:',
      options: [
        { id: 'a', text: 'Específico sobre o comportamento e o impacto gerado, reforçando boas práticas.' },
        { id: 'b', text: 'Evitado para não acostumar mal a equipe.' },
        { id: 'c', text: 'Genérico, como apenas "bom trabalho" uma vez por ano.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Reconhecer o que funcionou e por quê ajuda a pessoa e o time a repetirem comportamentos de sucesso.',
    },
    {
      conceptId: 'rituais',
      statement: 'Antes de criar um novo ritual semanal na equipe, o gestor deve perguntar:',
      options: [
        { id: 'a', text: 'Qual problema real essa reunião resolve que não poderia ser resolvido de forma assíncrona?' },
        { id: 'b', text: 'Como deixar a agenda de todos mais cheia?' },
        { id: 'c', text: 'Qual ferramenta de vídeo tem mais filtros?' },
      ],
      correctOptionId: 'a',
      explanation:
        'Questionar a necessidade do encontro evita burocracia em times enxutos.',
    },
  ],

  'metricas-riscos': [
    {
      conceptId: 'north-star',
      statement: 'O que define uma boa North Star Metric (Métrica Estrela Guia)?',
      options: [
        { id: 'a', text: 'Captura o momento central em que o cliente recebe valor e se correlaciona com crescimento sustentável.' },
        { id: 'b', text: 'Mede apenas quantas linhas de código o time escreveu na semana.' },
        { id: 'c', text: 'Considera somente visitas anônimas na página inicial sem retenção.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A North Star conecta o valor entregue ao usuário com o sucesso de longo prazo do negócio.',
    },
    {
      conceptId: 'north-star',
      statement: 'Para uma plataforma de streaming de música, qual seria a melhor North Star Metric?',
      options: [
        { id: 'a', text: 'Total de horas ou faixas ouvidas por usuários ativos semanais.' },
        { id: 'b', text: 'Quantidade de notificações push disparadas.' },
        { id: 'c', text: 'Número de downloads do app sem criação de conta.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Tempo ouvindo música traduz diretamente o valor consumido pelo usuário.',
    },
    {
      conceptId: 'north-star',
      statement: 'Por que acompanhar métricas de guarda-chuva / equilíbrio (guardrail metrics) junto à North Star?',
      options: [
        { id: 'a', text: 'Para evitar otimizar uma métrica destruindo qualidade, margem ou satisfação do cliente.' },
        { id: 'b', text: 'Para confundir a equipe com dezenas de números sem conexão.' },
        { id: 'c', text: 'Porque a North Star nunca deve ser compartilhada.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Guardrails garantem crescimento saudável sem sacrificar experiência ou sustentabilidade financeira.',
    },
    {
      conceptId: 'burn-rate',
      statement: 'O que significa "Net Burn Rate" de uma startup?',
      options: [
        { id: 'a', text: 'O quanto de caixa líquido a empresa consome por mês após descontar as receitas.' },
        { id: 'b', text: 'A velocidade média de entrega de histórias no Scrum.' },
        { id: 'c', text: 'A taxa de cliques em anúncios pagos.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Net Burn = despesas mensais menos receitas mensais; indica o consumo real do caixa.',
    },
    {
      conceptId: 'burn-rate',
      statement: 'Se uma startup tem R$ 600 mil em caixa e seu Net Burn Rate é de R$ 50 mil/mês, qual é seu Runway?',
      options: [
        { id: 'a', text: '12 meses.' },
        { id: 'b', text: '6 meses.' },
        { id: 'c', text: '30 meses.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Runway = Caixa disponível / Net Burn mensal = 600.000 / 50.000 = 12 meses.',
    },
    {
      conceptId: 'burn-rate',
      statement: 'Por que gestores de produto precisam entender Burn Rate e Runway?',
      options: [
        { id: 'a', text: 'Para calibrar apostas entre experimentos rápidos e projetos longos dentro do tempo de vida do caixa.' },
        { id: 'b', text: 'Para assumir o trabalho do contador na emissão de notas.' },
        { id: 'c', text: 'Para justificar aumento infinito de escopo sem metas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Cada semana de desenvolvimento consome runway; priorizar certo é uma decisão financeira também.',
    },
    {
      conceptId: 'velocity',
      statement: 'Como a métrica Velocity deve ser utilizada por um time ágil?',
      options: [
        { id: 'a', text: 'Internamente pelo próprio time para ganhar previsibilidade de capacidade entre sprints.' },
        { id: 'b', text: 'Para comparar e ranquear times diferentes com contextos distintos.' },
        { id: 'c', text: 'Como meta de bônus para forçar inflação artificial de pontos.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Comparar Velocity entre times ou usá-la como meta punitiva destorce as estimativas.',
    },
    {
      conceptId: 'velocity',
      statement: 'O que acontece quando a liderança pressiona um time para dobrar sua Velocity artificialmente?',
      options: [
        { id: 'a', text: 'As estimativas em pontos são infladas e a qualidade cai, sem aumento real de valor entregue.' },
        { id: 'b', text: 'O produto ganha Product-Market Fit automaticamente.' },
        { id: 'c', text: 'Os bugs desaparecem do sistema.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Lei de Goodhart: quando uma medida vira meta punitiva, ela deixa de ser uma boa medida.',
    },
    {
      conceptId: 'velocity',
      statement: 'Além de pontos por sprint, qual métrica complementar ajuda a prever prazos de entrega?',
      options: [
        { id: 'a', text: 'Throughput (itens concluídos por período) e Cycle Time histórico.' },
        { id: 'b', text: 'Número de cafés consumidos na semana.' },
        { id: 'c', text: 'Tamanho do documento de requisitos em páginas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Dados históricos de fluxo (Throughput e Cycle Time) oferecem previsões baseadas em fatos reais.',
    },
    {
      conceptId: 'gestao-riscos',
      statement: 'Em uma Matriz de Riscos (Probabilidade × Impacto), quais riscos exigem plano imediato de mitigação?',
      options: [
        { id: 'a', text: 'Os de alta probabilidade e alto impacto para o negócio ou usuário.' },
        { id: 'b', text: 'Apenas os de impacto insignificante e probabilidade quase nula.' },
        { id: 'c', text: 'Somente riscos já ocorridos há dois anos.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Priorizar o quadrante crítico concentra energia no que realmente pode inviabilizar o projeto.',
    },
    {
      conceptId: 'gestao-riscos',
      statement: 'Como funciona a técnica de "Pre-mortem" antes de lançar um projeto importante?',
      options: [
        { id: 'a', text: 'O time imagina que o projeto falhou no futuro e lista causas prováveis para preveni-las hoje.' },
        { id: 'b', text: 'Espera-se o projeto fracassar para só então analisar o que ocorreu.' },
        { id: 'c', text: 'Proíbe-se levantar preocupações antes do lançamento.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O pre-mortem dá permissão segura para revelar riscos ocultos enquanto ainda há tempo de agir.',
    },
    {
      conceptId: 'gestao-riscos',
      statement: 'Quais são as quatro respostas clássicas a um risco identificado em projetos?',
      options: [
        { id: 'a', text: 'Evitar, Mitigar, Transferir ou Aceitar.' },
        { id: 'b', text: 'Ignorar, Adiar, Esconder ou Culpar.' },
        { id: 'c', text: 'Copiar, Colar, Imprimir ou Arquivar.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Nem todo risco precisa ser eliminado; decidir conscientemente entre mitigar, transferir, evitar ou aceitar dá controle.',
    },
    {
      conceptId: 'north-star',
      statement: 'O que diferencia uma métrica "leading" (antecedente) de uma "lagging" (atrasada)?',
      options: [
        { id: 'a', text: 'Leading indica sinais precoces de tendência (ex.: ativação), enquanto lagging reflete resultado consolidado (ex.: receita anual).' },
        { id: 'b', text: 'Lagging é sempre mais rápida de mudar do que leading.' },
        { id: 'c', text: 'Não existe relação entre sinais precoces e receita futura.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Métricas antecedentes ajudam o time a agir cedo antes que o resultado final seja afetado.',
    },
    {
      conceptId: 'burn-rate',
      statement: 'Quando o runway de uma startup cai abaixo de 6 meses, qual deve ser a prioridade de gestão?',
      options: [
        { id: 'a', text: 'Ajustar gastos, focar em receita/marcos essenciais de tração e iniciar captação ou plano de sobrevivência.' },
        { id: 'b', text: 'Contratar o dobro de pessoas sem validar vendas.' },
        { id: 'c', text: 'Deixar de acompanhar o fluxo de caixa.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Rodadas ou ajustes operacionais levam meses; agir com antecedência evita ficar sem caixa.',
    },
  ],

  'fundamentos-gp': [
    {
      conceptId: 'ciclo-de-vida',
      statement: 'Qual é a sequência clássica dos grupos de processos no ciclo de vida de um projeto?',
      options: [
        { id: 'a', text: 'Iniciação, Planejamento, Execução, Monitoramento/Controle e Encerramento.' },
        { id: 'b', text: 'Encerramento, Contratação, Vendas e Improviso.' },
        { id: 'c', text: 'Execução imediata seguida apenas de cobrança financeira.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Essas cinco fases estruturam desde a autorização do projeto até a entrega formal e lições aprendidas.',
    },
    {
      conceptId: 'ciclo-de-vida',
      statement: 'Em que se diferencia um ciclo de vida preditivo (cascata) de um ciclo adaptativo (ágil)?',
      options: [
        { id: 'a', text: 'O preditivo detalha escopo e prazos no início; o adaptativo entrega em incrementos curtos com feedback contínuo.' },
        { id: 'b', text: 'O adaptativo dispensa qualquer planejamento ou objetivo claro.' },
        { id: 'c', text: 'O preditivo proíbe qualquer documentação de requisitos.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Ciclos adaptativos funcionam melhor sob alta incerteza, enquanto preditivos atendem escopos estáveis e regulados.',
    },
    {
      conceptId: 'ciclo-de-vida',
      statement: 'Por que o monitoramento e controle acontecem em paralelo à execução e não só no fim do projeto?',
      options: [
        { id: 'a', text: 'Para detectar desvios de prazo, custo ou escopo cedo e corrigir a rota enquanto há tempo.' },
        { id: 'b', text: 'Para aumentar a quantidade de reuniões burocráticas do time.' },
        { id: 'c', text: 'Porque o encerramento não envolve entregas reais.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Acompanhar continuamente evita surpresas tardias quando o orçamento ou prazo já acabou.',
    },
    {
      conceptId: 'ciclo-de-vida',
      statement: 'Em que fase do ciclo de vida do projeto o custo para corrigir uma mudança de escopo costuma ser menor?',
      options: [
        { id: 'a', text: 'Na iniciação e no planejamento inicial, antes da construção em larga escala.' },
        { id: 'b', text: 'No último dia antes do lançamento em produção.' },
        { id: 'c', text: 'Após o encerramento formal e desmobilização da equipe.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Quanto mais cedo um ajuste é feito, menor o retrabalho técnico e financeiro acumulado.',
    },
    {
      conceptId: 'escopo-eap',
      statement: 'Qual é o objetivo principal de uma Estrutura Analítica do Projeto (EAP / WBS)?',
      options: [
        { id: 'a', text: 'Decompor o escopo total do projeto em entregas menores e pacotes de trabalho gerenciáveis.' },
        { id: 'b', text: 'Substituir o contrato de trabalho dos colaboradores.' },
        { id: 'c', text: 'Definir apenas as cores e a identidade visual do produto.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A EAP organiza hierarquicamente tudo que precisa ser entregue, facilitando estimativas e responsabilidades.',
    },
    {
      conceptId: 'escopo-eap',
      statement: 'O que significa a "Regra dos 100%" na construção de uma EAP?',
      options: [
        { id: 'a', text: 'A EAP deve incluir 100% do trabalho necessário para entregar o escopo do projeto, nem mais, nem menos.' },
        { id: 'b', text: 'Todas as tarefas devem durar exatamente 100 horas.' },
        { id: 'c', text: 'Cem por cento da equipe precisa trabalhar na mesma tarefa.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A regra garante que nada essencial seja esquecido e que trabalho fora do escopo não entre sem controle.',
    },
    {
      conceptId: 'escopo-eap',
      statement: 'Por que documentar explicitamente o "não escopo" (o que fica fora do projeto) é tão importante?',
      options: [
        { id: 'a', text: 'Alinha expectativas com patrocinadores e evita discussões futuras sobre entregas não combinadas.' },
        { id: 'b', text: 'Impede que o produto evolua em versões futuras.' },
        { id: 'c', text: 'Serve apenas para alongar o documento de planejamento.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Deixar claro o que não faz parte da entrega protege prazo, orçamento e foco do time.',
    },
    {
      conceptId: 'escopo-eap',
      statement: 'Qual critério ajuda a saber quando parar de subdividir um pacote de trabalho na EAP?',
      options: [
        { id: 'a', text: 'Quando o pacote já permite estimar prazo, custo e atribuir um responsável com clareza.' },
        { id: 'b', text: 'Quando cada linha representa um clique individual de mouse.' },
        { id: 'c', text: 'Apenas quando o documento ultrapassa 500 linhas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Subdividir além do necessário gera microgerenciamento; o nível ideal dá previsibilidade sem burocracia.',
    },
    {
      conceptId: 'stakeholders',
      statement: 'Quem são os stakeholders (partes interessadas) de um projeto?',
      options: [
        { id: 'a', text: 'Pessoas, grupos ou organizações que afetam ou são afetadas pelas decisões e resultados do projeto.' },
        { id: 'b', text: 'Apenas os acionistas com participação majoritária na empresa.' },
        { id: 'c', text: 'Somente os desenvolvedores que escrevem o código.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Clientes, equipe, liderança, parceiros e áreas de apoio podem influenciar diretamente o sucesso do projeto.',
    },
    {
      conceptId: 'stakeholders',
      statement: 'Na matriz Poder × Interesse de stakeholders, como tratar quem tem alto poder e alto interesse?',
      options: [
        { id: 'a', text: 'Gerenciar de perto, envolvendo em decisões-chave e mantendo comunicação frequente.' },
        { id: 'b', text: 'Ignorar até a data final de entrega.' },
        { id: 'c', text: 'Enviar apenas um e-mail automático por ano.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Stakeholders com alto poder e alto interesse podem destravar recursos ou bloquear o projeto se não forem alinhados.',
    },
    {
      conceptId: 'stakeholders',
      statement: 'Como lidar na matriz Poder × Interesse com stakeholders de baixo poder e alto interesse?',
      options: [
        { id: 'a', text: 'Mantê-los informados com atualizações claras, aproveitando feedbacks sem sobrecarregar aprovações.' },
        { id: 'b', text: 'Transferir todas as decisões técnicas para eles.' },
        { id: 'c', text: 'Excluir qualquer acesso deles às novidades do produto.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Manter esse grupo bem informado gera engajamento e apoio sem criar gargalos decisórios.',
    },
    {
      conceptId: 'termo-abertura',
      statement: 'Qual é a função principal do Termo de Abertura do Projeto (TAP / Project Charter)?',
      options: [
        { id: 'a', text: 'Formalizar a existência do projeto, alinhar objetivos, premissas, marcos e dar autoridade ao responsável.' },
        { id: 'b', text: 'Detalhar cada linha de código e teste unitário do sistema.' },
        { id: 'c', text: 'Registrar os erros ocorridos após o encerramento do projeto.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O TAP cria acordo inicial entre patrocinador e time sobre o porquê, o quê e os limites do projeto.',
    },
    {
      conceptId: 'termo-abertura',
      statement: 'Quais elementos essenciais devem constar em um Termo de Abertura enxuto para startup?',
      options: [
        { id: 'a', text: 'Problema/justificativa, objetivo mensurável, escopo macro, riscos iniciais, orçamento/prazo e patrocinador.' },
        { id: 'b', text: 'Lista de senhas do servidor e currículo completo da equipe.' },
        { id: 'c', text: 'Apenas o nome fantasia do projeto sem critérios de sucesso.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Um TAP de uma página basta para alinhar visão, restrições e critérios de sucesso antes de executar.',
    },
    {
      conceptId: 'termo-abertura',
      statement: 'Quando um projeto é iniciado sem Termo de Abertura ou alinhamento formal mínimo, qual risco cresce?',
      options: [
        { id: 'a', text: 'Objetivos ambíguos, conflitos entre áreas e falta de patrocínio para remover impedimentos.' },
        { id: 'b', text: 'Aumento automático da velocidade de entrega.' },
        { id: 'c', text: 'Eliminação de todos os riscos técnicos.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Sem alinhamento inicial claro, cada stakeholder assume prioridades diferentes durante a execução.',
    },
  ],

  'planejamento-estimativas': [
    {
      conceptId: 'estimativas',
      statement: 'O que os Story Points medem em estimativas ágeis?',
      options: [
        { id: 'a', text: 'Esforço relativo considerando complexidade, incerteza e volume de trabalho, e não horas exatas.' },
        { id: 'b', text: 'O salário por hora de cada integrante da equipe.' },
        { id: 'c', text: 'O número exato de linhas de código a serem escritas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Estimar relativamente reduz o viés de otimismo de prever horas absolutas em trabalho criativo.',
    },
    {
      conceptId: 'estimativas',
      statement: 'Como funciona a dinâmica do Planning Poker em um time ágil?',
      options: [
        { id: 'a', text: 'Cada membro vota simultaneamente sua estimativa e divergências são discutidas para alinhar entendimento.' },
        { id: 'b', text: 'O gestor impõe um número secreto sem ouvir quem executa.' },
        { id: 'c', text: 'Vence a menor estimativa automaticamente sem debate.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A revelação simultânea evita efeito âncora e expõe dúvidas técnicas ocultas nos extremos da votação.',
    },
    {
      conceptId: 'estimativas',
      statement: 'Por que muitas equipes usam a sequência de Fibonacci (1, 2, 3, 5, 8, 13...) ao estimar tarefas?',
      options: [
        { id: 'a', text: 'Porque a distância crescente entre números reflete a maior incerteza em itens grandes.' },
        { id: 'b', text: 'Porque é proibido ter tarefas com esforço par.' },
        { id: 'c', text: 'Para calcular juros compostos do orçamento.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Quanto maior o item, menor a precisão; intervalos largos evitam debates inúteis entre 11 e 12.',
    },
    {
      conceptId: 'estimativas',
      statement: 'Quando um item recebe estimativa muito alta (ex.: 13 ou 21 pontos) no refinamento, o que é recomendável fazer?',
      options: [
        { id: 'a', text: 'Quebrá-lo em histórias menores e independentes ou criar uma spike para reduzir incerteza.' },
        { id: 'b', text: 'Esconder o item do backlog para melhorar a velocidade.' },
        { id: 'c', text: 'Forçar todos a votarem "2" para caber na sprint.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Itens grandes carregam alto risco e costumam travar a sprint; fatiar entrega valor mais rápido.',
    },
    {
      conceptId: 'estimativas',
      statement: 'Por que estimativas devem ser entendidas como faixas probabilísticas e não promessas rígidas?',
      options: [
        { id: 'a', text: 'Porque envolvem suposições e riscos que se refinam conforme o time aprende durante a execução.' },
        { id: 'b', text: 'Porque nenhuma equipe deve cumprir prazos combinados.' },
        { id: 'c', text: 'Porque números aleatórios funcionam melhor que histórico.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Comunicar estimativas com nível de confiança evita compromissos irreais diante da incerteza.',
    },
    {
      conceptId: 'cronograma',
      statement: 'O que é o Caminho Crítico (Critical Path) em um cronograma de projeto?',
      options: [
        { id: 'a', text: 'A sequência de atividades dependentes com folga zero que determina a duração mínima total do projeto.' },
        { id: 'b', text: 'A lista de tarefas opcionais que podem atrasar sem impactar a entrega.' },
        { id: 'c', text: 'O trajeto físico do escritório até o cliente.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Qualquer atraso em uma atividade do caminho crítico atrasa diretamente a data final do projeto.',
    },
    {
      conceptId: 'cronograma',
      statement: 'Qual é a principal utilidade de um Gráfico de Gantt no planejamento?',
      options: [
        { id: 'a', text: 'Visualizar tarefas ao longo do tempo, marcos, durações e dependências entre entregas.' },
        { id: 'b', text: 'Substituir testes automatizados de software.' },
        { id: 'c', text: 'Armazenar logs de erros de produção.' },
      ],
      correctOptionId: 'a',
      explanation:
        'O Gantt dá clareza visual sobre sequenciamento, paralelismo e datas-chave para stakeholders.',
    },
    {
      conceptId: 'cronograma',
      statement: 'O que significa "folga" (float/slack) de uma atividade no cronograma?',
      options: [
        { id: 'a', text: 'O tempo que uma tarefa pode atrasar sem comprometer o início da próxima dependente ou a data final.' },
        { id: 'b', text: 'Dias de férias extras não planejados.' },
        { id: 'c', text: 'Quantidade de reuniões canceladas no mês.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Conhecer a folga permite realocar pessoas temporariamente para destravar o caminho crítico.',
    },
    {
      conceptId: 'cronograma',
      statement: 'Qual a diferença entre as técnicas "Fast Tracking" e "Crashing" para comprimir um cronograma?',
      options: [
        { id: 'a', text: 'Fast tracking paraleliza atividades antes sequenciais; crashing adiciona recursos para reduzir duração.' },
        { id: 'b', text: 'Crashing significa cancelar o projeto e fast tracking ignorar qualidade.' },
        { id: 'c', text: 'Ambas reduzem o escopo para zero.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Paralelizar aumenta risco de retrabalho, enquanto crashing costuma elevar custos.',
    },
    {
      conceptId: 'cronograma',
      statement: 'Por que definir marcos (milestones) no cronograma ajuda o acompanhamento?',
      options: [
        { id: 'a', text: 'Cria pontos objetivos de verificação de progresso e tomada de decisão com duração zero.' },
        { id: 'b', text: 'Dobra a carga horária da equipe automaticamente.' },
        { id: 'c', text: 'Elimina dependências entre tarefas técnicas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Marcos sinalizam transições críticas (ex.: aprovação de protótipo ou go-live) para todo o time.',
    },
    {
      conceptId: 'orcamento',
      statement: 'Em gestão de orçamento de projetos, o que é a "linha de base de custos" (cost baseline)?',
      options: [
        { id: 'a', text: 'O orçamento aprovado distribuído no tempo usado para comparar o gasto planejado versus o real.' },
        { id: 'b', text: 'A lista de desejos sem limite financeiro.' },
        { id: 'c', text: 'Apenas o valor gasto com café e escritório.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A linha de base permite medir desvios financeiros cedo e justificar ajustes com transparência.',
    },
    {
      conceptId: 'orcamento',
      statement: 'Qual a diferença entre estimativa "Top-Down" e "Bottom-Up" para montar um orçamento?',
      options: [
        { id: 'a', text: 'Top-down parte de um teto/macroestimativa; bottom-up soma custos detalhados dos pacotes da EAP.' },
        { id: 'b', text: 'Bottom-up ignora completamente as tarefas do projeto.' },
        { id: 'c', text: 'Top-down sempre é mais detalhada que bottom-up.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Combinar as duas abordagens ajuda a validar se o plano detalhado cabe na restrição financeira do negócio.',
    },
    {
      conceptId: 'orcamento',
      statement: 'Para que serve a "reserva de contingência" dentro do orçamento do projeto?',
      options: [
        { id: 'a', text: 'Cobrir riscos identificados que podem ocorrer durante a execução, com critério claro de uso.' },
        { id: 'b', text: 'Pagar despesas pessoais fora do projeto.' },
        { id: 'c', text: 'Inflar o preço sem justificativa técnica.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Reservas para riscos conhecidos evitam paralisações quando imprevistos previstos acontecem.',
    },
    {
      conceptId: 'orcamento',
      statement: 'Como custos fixos e custos variáveis se comportam em um projeto de produto digital?',
      options: [
        { id: 'a', text: 'Fixos não mudam com volume imediato (ex.: licenças base); variáveis escalam conforme uso ou horas contratadas.' },
        { id: 'b', text: 'Custos fixos dobram a cada novo usuário cadastrado no primeiro dia.' },
        { id: 'c', text: 'Custos variáveis nunca afetam a margem da startup.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Separar custos fixos e variáveis permite projetar impacto financeiro conforme a adoção cresce.',
    },
  ],

  'execucao-controle': [
    {
      conceptId: 'ferramentas-gp',
      statement: 'Qual critério deve guiar a escolha de uma ferramenta de gestão de projetos (ex.: Jira, Linear, Trello, Asana)?',
      options: [
        { id: 'a', text: 'Adequação ao tamanho do time, maturidade do fluxo de trabalho e facilidade de adoção diária.' },
        { id: 'b', text: 'Escolher a ferramenta com mais campos obrigatórios possível para burocratizar.' },
        { id: 'c', text: 'Adotar cinco ferramentas diferentes sem integração para a mesma equipe.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A ferramenta deve servir ao processo da equipe; complexidade excessiva faz o time parar de atualizar os cards.',
    },
    {
      conceptId: 'ferramentas-gp',
      statement: 'Em ferramentas como o Jira, para que servem fluxos de status (workflows) bem configurados?',
      options: [
        { id: 'a', text: 'Dar visibilidade real da etapa de cada entrega e identificar onde o trabalho está travado.' },
        { id: 'b', text: 'Impedir que desenvolvedores conversem entre si.' },
        { id: 'c', text: 'Substituir completamente testes de qualidade.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Colunas claras (ex.: A fazer, Em progresso, Revisão, Concluído) expõem gargalos em segundos.',
    },
    {
      conceptId: 'ferramentas-gp',
      statement: 'Qual é a vantagem de padronizar tipos de itens (ex.: Épico, História, Tarefa, Bug) na ferramenta de gestão?',
      options: [
        { id: 'a', text: 'Permite conectar entregas operacionais a objetivos maiores e analisar quanto esforço vai para bugs vs valor novo.' },
        { id: 'b', text: 'Obriga todo bug a virar um projeto de 6 meses.' },
        { id: 'c', text: 'Serve apenas para colorir o quadro.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Hierarquia e categorização trazem clareza tanto para quem executa quanto para relatórios gerenciais.',
    },
    {
      conceptId: 'ferramentas-gp',
      statement: 'Por que configurar automações simples (ex.: mover card ao abrir/aprovar PR) na ferramenta de gestão ajuda o time?',
      options: [
        { id: 'a', text: 'Mantém o quadro sincronizado com a realidade sem exigir trabalho manual repetitivo.' },
        { id: 'b', text: 'Escreve o código das funcionalidades sozinho.' },
        { id: 'c', text: 'Dispensa a definição de prioridades pelo Product Owner.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Reduzir atrito de atualização garante dados confiáveis no quadro sem roubar tempo de construção.',
    },
    {
      conceptId: 'ferramentas-gp',
      statement: 'Qual é um erro frequente ao implantar uma ferramenta de gestão de projetos em startups?',
      options: [
        { id: 'a', text: 'Copiar processos pesados de grandes corporações sem adaptá-los à velocidade do time.' },
        { id: 'b', text: 'Começar com um fluxo simples e evoluir conforme a necessidade.' },
        { id: 'c', text: 'Integrar a ferramenta com comunicação e repositório de código.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Excesso de formulários e aprovações engessa times pequenos e cria rejeição à ferramenta.',
    },
    {
      conceptId: 'controle-mudancas',
      statement: 'O que caracteriza o fenômeno de "Scope Creep" (desvio de escopo) em um projeto?',
      options: [
        { id: 'a', text: 'Inclusão contínua e não controlada de novos requisitos sem ajustar prazo, orçamento ou prioridades.' },
        { id: 'b', text: 'Remover funcionalidades sem valor após validar com usuários.' },
        { id: 'c', text: 'Entregar o escopo combinado antes do prazo.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Pequenos pedidos "inocentes" acumulados fora de controle comprometem qualidade e datas de entrega.',
    },
    {
      conceptId: 'controle-mudancas',
      statement: 'Quando um stakeholder pede uma nova funcionalidade urgente no meio do ciclo, qual deve ser a resposta estruturada?',
      options: [
        { id: 'a', text: 'Avaliar o impacto em prazo/esforço e negociar explicitamente o que entra, o que sai ou se vai para o próximo ciclo.' },
        { id: 'b', text: 'Aceitar tudo em silêncio e cobrar horas extras infinitas do time.' },
        { id: 'c', text: 'Recusar qualquer conversa sem entender a dor do negócio.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Controle de mudanças não é dizer "não" sempre, mas tornar explícitos os trade-offs de cada alteração.',
    },
    {
      conceptId: 'controle-mudancas',
      statement: 'Qual prática de iniciação e planejamento previne melhor o Scope Creep durante a execução?',
      options: [
        { id: 'a', text: 'Critérios de aceite claros, escopo/não-escopo documentados e canal único de priorização.' },
        { id: 'b', text: 'Receber pedidos informais por mensagens privadas sem registro.' },
        { id: 'c', text: 'Evitar mostrar protótipos para clientes até o lançamento final.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Pedidos centralizados e critérios de aceite objetivos impedem ambiguidades e entradas paralelas.',
    },
    {
      conceptId: 'controle-mudancas',
      statement: 'Em contextos ágeis, como mudanças de escopo são tratadas sem perder controle?',
      options: [
        { id: 'a', text: 'Protegendo o escopo da sprint atual e repriorizando o backlog para as próximas iterações.' },
        { id: 'b', text: 'Alterando todas as metas da sprint diariamente.' },
        { id: 'c', text: 'Proibindo mudanças no backlog pelos próximos 12 meses.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Sprints curtas oferecem janelas frequentes para absorver mudanças sem destruir o foco corrente.',
    },
    {
      conceptId: 'controle-mudancas',
      statement: 'Qual o papel de um registro simples de solicitações de mudança (Change Log)?',
      options: [
        { id: 'a', text: 'Documentar o que mudou, por que mudou, quem aprovou e qual foi o impacto no plano.' },
        { id: 'b', text: 'Punir quem deu sugestões de melhoria.' },
        { id: 'c', text: 'Substituir o controle de versão do código.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Rastrear decisões evita esquecimentos e explica variações de prazo ou orçamento ao final do projeto.',
    },
    {
      conceptId: 'relatorios-status',
      statement: 'Qual é o objetivo principal de um relatório de status (Status Report) para stakeholders?',
      options: [
        { id: 'a', text: 'Comunicar saúde do projeto (prazo, escopo, riscos), avanços recentes, próximos passos e decisões necessárias.' },
        { id: 'b', text: 'Copiar todas as mensagens do chat da semana sem síntese.' },
        { id: 'c', text: 'Esconder atrasos até o último dia.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Um bom status report economiza tempo de leitura e foca no que precisa de alinhamento ou ação.',
    },
    {
      conceptId: 'relatorios-status',
      statement: 'No padrão de semáforo (Verde / Amarelo / Vermelho) de relatórios de status, o que indica o status "Amarelo"?',
      options: [
        { id: 'a', text: 'Há riscos ou desvios relevantes que exigem atenção ou plano de ação, mas ainda há tempo de recuperar.' },
        { id: 'b', text: 'O projeto foi cancelado definitivamente.' },
        { id: 'c', text: 'Tudo está 100% adiantado sem nenhum risco.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Sinalizar "Amarelo" cedo mobiliza apoio antes que o problema se torne crítico ("Vermelho").',
    },
    {
      conceptId: 'relatorios-status',
      statement: 'Por que estruturar um relatório de status com resumo executivo logo no topo?',
      options: [
        { id: 'a', text: 'Permite que lideranças ocupadas entendam o essencial em 30 segundos antes de ler detalhes.' },
        { id: 'b', text: 'Para evitar escrever quais são os bloqueios.' },
        { id: 'c', text: 'Porque ninguém lê a primeira linha de um documento.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Comunicação executiva começa pela conclusão (BLUF — Bottom Line Up Front).',
    },
    {
      conceptId: 'relatorios-status',
      statement: 'Qual elemento transforma um relatório de status passivo em ferramenta de gestão ativa?',
      options: [
        { id: 'a', text: 'Listar claramente bloqueios com dono e data para destravamento.' },
        { id: 'b', text: 'Usar apenas adjetivos vagos como "tudo caminhando".' },
        { id: 'c', text: 'Omitir métricas e marcos acordados.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Explicitar pedidos de ajuda e responsáveis acelera decisões que dependem de fora da equipe.',
    },
  ],

  'qualidade-entrega': [
    {
      conceptId: 'definition-of-done',
      statement: 'O que é a Definition of Done (DoD / Definição de Concluído) em um time ágil?',
      options: [
        { id: 'a', text: 'Um acordo coletivo com critérios de qualidade que todo incremento deve cumprir para ser considerado pronto.' },
        { id: 'b', text: 'A opinião individual de quem escreveu o código de que "na minha máquina funciona".' },
        { id: 'c', text: 'Uma lista de desejos para o próximo ano.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A DoD garante transparência e padrão de qualidade consistente (ex.: testes, revisão, documentação, deploy).',
    },
    {
      conceptId: 'definition-of-done',
      statement: 'Qual a diferença entre "Critérios de Aceite" e "Definition of Done (DoD)"?',
      options: [
        { id: 'a', text: 'Critérios de aceite são específicos de cada história/item; a DoD vale para todos os itens entregues pelo time.' },
        { id: 'b', text: 'São exatamente a mesma coisa com nomes diferentes.' },
        { id: 'c', text: 'Critérios de aceite só existem após o deploy em produção.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Os critérios validam o comportamento da funcionalidade; a DoD assegura o padrão técnico e operacional global.',
    },
    {
      conceptId: 'definition-of-done',
      statement: 'Qual impacto negativo ocorre quando um time declara itens "prontos" sem cumprir a DoD?',
      options: [
        { id: 'a', text: 'Cria trabalho oculto não finalizado (testes pendentes, bugs, falta de deploy) que explode nas sprints seguintes.' },
        { id: 'b', text: 'Aumenta a confiabilidade real do produto em produção.' },
        { id: 'c', text: 'Elimina a necessidade de monitoramento.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Falsa sensação de conclusão mascara atrasos reais e reduz a previsibilidade da equipe.',
    },
    {
      conceptId: 'definition-of-done',
      statement: 'A Definition of Done deve ser estática para sempre ou pode evoluir?',
      options: [
        { id: 'a', text: 'Deve evoluir em retrospectivas conforme o time amadurece suas práticas e automações de qualidade.' },
        { id: 'b', text: 'Nunca pode ser alterada depois da primeira semana da empresa.' },
        { id: 'c', text: 'Deve mudar no meio de cada tarefa sem avisar o time.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Conforme testes e pipelines evoluem, a DoD eleva gradualmente a barra de qualidade do produto.',
    },
    {
      conceptId: 'ci-cd',
      statement: 'O que significa Integração Contínua (CI — Continuous Integration)?',
      options: [
        { id: 'a', text: 'Integrar alterações de código frequentemente no repositório principal com build e testes automatizados a cada envio.' },
        { id: 'b', text: 'Juntar o trabalho de todos os desenvolvedores apenas uma vez a cada seis meses.' },
        { id: 'c', text: 'Fazer deploy direto em produção sem executar nenhum teste.' },
      ],
      correctOptionId: 'a',
      explanation:
        'CI detecta conflitos e regressões minutos após a alteração, evitando longas crises de integração.',
    },
    {
      conceptId: 'ci-cd',
      statement: 'Qual a diferença entre Entrega Contínua (Continuous Delivery) e Implantação Contínua (Continuous Deployment)?',
      options: [
        { id: 'a', text: 'Na Entrega Contínua o código está sempre pronto para ir a produção com aprovação manual; na Implantação vai automaticamente.' },
        { id: 'b', text: 'Entrega Contínua não usa testes automatizados.' },
        { id: 'c', text: 'Implantação Contínua significa enviar o código por e-mail ao cliente.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Ambas mantêm o software implantável a qualquer momento, diferindo apenas no gatilho final de publicação.',
    },
    {
      conceptId: 'ci-cd',
      statement: 'Por que pipelines de CI/CD são estratégicos para gestão de projetos em startups?',
      options: [
        { id: 'a', text: 'Reduzem risco de deploys manuais, encurtam o ciclo de feedback com usuários e permitem entregas frequentes.' },
        { id: 'b', text: 'Substituem a necessidade de conversar com clientes.' },
        { id: 'c', text: 'Impedem o uso de feature flags.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Entregar lotes pequenos com frequência diminui o impacto de eventuais falhas e acelera validação.',
    },
    {
      conceptId: 'ci-cd',
      statement: 'Quando a esteira de CI falha (build vermelho), qual deve ser a atitude prioritária do time?',
      options: [
        { id: 'a', text: 'Investigar e corrigir rapidamente para manter a branch principal sempre saudável e implantável.' },
        { id: 'b', text: 'Desligar os testes automatizados para o build ficar verde.' },
        { id: 'c', text: 'Continuar empilhando novas features ignorando o erro por semanas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Ignorar falhas de CI corrói a confiança nos testes e trava entregas urgentes quando mais se precisa.',
    },
    {
      conceptId: 'divida-tecnica',
      statement: 'O que é Dívida Técnica em um projeto de software?',
      options: [
        { id: 'a', text: 'O custo futuro de retrabalho gerado ao escolher soluções rápidas hoje em vez da melhor abordagem estrutural.' },
        { id: 'b', text: 'Um empréstimo bancário feito para comprar computadores.' },
        { id: 'c', text: 'Qualquer tarefa de design de interface.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Assim como uma dívida financeira, atalhos técnicos cobram "juros" em lentidão e bugs se não forem pagos.',
    },
    {
      conceptId: 'divida-tecnica',
      statement: 'Quando assumir dívida técnica de forma consciente faz sentido em uma startup?',
      options: [
        { id: 'a', text: 'Para validar uma hipótese crítica rapidamente no mercado, com plano claro de refatoração se vingar.' },
        { id: 'b', text: 'Sempre, em 100% do código, sem nunca pagar ou documentar nada.' },
        { id: 'c', text: 'Apenas para evitar escrever qualquer tipo de teste automatizado para sempre.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Dívida técnica deliberada é uma ferramenta de velocidade quando gerenciada com visibilidade e limite.',
    },
    {
      conceptId: 'divida-tecnica',
      statement: 'Como equilibrar entrega de novas funcionalidades e pagamento de dívida técnica no roadmap?',
      options: [
        { id: 'a', text: 'Tornar a dívida visível no backlog, priorizando itens que mais travam velocidade, estabilidade ou segurança.' },
        { id: 'b', text: 'Parar todo o negócio por um ano para reescrever tudo do zero sem critério.' },
        { id: 'c', text: 'Proibir a engenharia de mencionar problemas estruturais.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Reservar capacidade contínua para dívidas de alto impacto mantém o ritmo sustentável de entregas.',
    },
    {
      conceptId: 'code-review',
      statement: 'Além de encontrar bugs, qual é outro grande benefício do Code Review (revisão de código) no time?',
      options: [
        { id: 'a', text: 'Compartilhar conhecimento da arquitetura, manter padrão do código e elevar a qualidade coletiva.' },
        { id: 'b', text: 'Atrasar entregas propositalmente por vaidade técnica.' },
        { id: 'c', text: 'Substituir completamente a necessidade de testes em produção.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Revisões reduzem silos individuais ("fator ônibus") e disseminam boas práticas entre pares.',
    },
    {
      conceptId: 'code-review',
      statement: 'Qual boa prática torna um Pull Request (PR) muito mais rápido e eficaz de revisar?',
      options: [
        { id: 'a', text: 'Enviar PRs pequenos e focados em um objetivo, com descrição clara do contexto e como testar.' },
        { id: 'b', text: 'Acumular 5.000 linhas alteradas de 10 assuntos diferentes em um único PR.' },
        { id: 'c', text: 'Enviar código sem rodar linter ou testes locais.' },
      ],
      correctOptionId: 'a',
      explanation:
        'PRs pequenos recebem feedback mais cuidadoso e reduzem drasticamente o tempo de ciclo até o merge.',
    },
    {
      conceptId: 'code-review',
      statement: 'Como deve ser o tom de comentários em uma revisão de código saudável?',
      options: [
        { id: 'a', text: 'Construtivo, focado no código e nos riscos, diferenciando sugestões opcionais de bloqueios reais.' },
        { id: 'b', text: 'Agressivo contra a pessoa autora do código.' },
        { id: 'c', text: 'Aprovar tudo em 2 segundos sem ler nenhuma linha.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Feedback respeitoso e objetivo fortalece a colaboração sem travar o fluxo por preferências estilísticas menores.',
    },
  ],

  'encerramento-melhoria': [
    {
      conceptId: 'licoes-aprendidas',
      statement: 'Qual é o melhor momento para registrar Lições Aprendidas em um projeto?',
      options: [
        { id: 'a', text: 'Ao longo de todo o projeto (ao fim de ciclos/marcos) e consolidando no encerramento formal.' },
        { id: 'b', text: 'Apenas cinco anos depois, se alguém ainda lembrar.' },
        { id: 'c', text: 'Somente quando o projeto foi um fracasso total.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Registrar aprendizados enquanto estão frescos evita esquecimentos e melhora projetos simultâneos.',
    },
    {
      conceptId: 'licoes-aprendidas',
      statement: 'O que transforma uma lista de lições aprendidas em melhoria real para a organização?',
      options: [
        { id: 'a', text: 'Definir recomendações acionáveis, atualizar processos/templates e compartilhar com outras equipes.' },
        { id: 'b', text: 'Salvar um arquivo genérico em uma pasta privada que ninguém abre.' },
        { id: 'c', text: 'Anotar apenas elogios vagos sem causa raiz.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Lições aprendidas só geram valor quando mudam hábitos, checklists ou critérios em ciclos futuros.',
    },
    {
      conceptId: 'licoes-aprendidas',
      statement: 'Em uma reunião de lições aprendidas, quais perspectivas devem ser coletadas?',
      options: [
        { id: 'a', text: 'Tanto o que funcionou bem (para repetir) quanto o que gerou atrito ou desvio (para ajustar).' },
        { id: 'b', text: 'Apenas a visão da diretoria sobre faturamento.' },
        { id: 'c', text: 'Somente reclamações pessoais sem contexto técnico.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Entender sucessos e falhas de processo cria uma visão equilibrada do desempenho da equipe.',
    },
    {
      conceptId: 'licoes-aprendidas',
      statement: 'Por que envolver representantes de diferentes áreas (produto, engenharia, operação) no encerramento?',
      options: [
        { id: 'a', text: 'Porque problemas de ponta a ponta costumam surgir nas interfaces e handoffs entre equipes.' },
        { id: 'b', text: 'Para tornar a reunião longa e sem foco.' },
        { id: 'c', text: 'Para terceirizar a responsabilidade da entrega.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Cada área enxerga gargalos que passam despercebidos dentro de um único silo.',
    },
    {
      conceptId: 'post-mortem',
      statement: 'Qual é o princípio central de um "Blameless Post-mortem" (análise pós-incidente livre de culpa)?',
      options: [
        { id: 'a', text: 'Assumir que pessoas agiram com boa intenção dadas as informações da hora, investigando falhas de sistema e processo.' },
        { id: 'b', text: 'Encontrar rapidamente um culpado individual para punir e encerrar o assunto.' },
        { id: 'c', text: 'Fingir que o incidente nunca aconteceu.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Ambientes punitivos fazem pessoas esconderem erros; foco sistêmico previne que a falha se repita.',
    },
    {
      conceptId: 'post-mortem',
      statement: 'Quais seções são essenciais em um bom documento de Post-mortem?',
      options: [
        { id: 'a', text: 'Resumo do impacto, linha do tempo factual, causas-raiz contribuintes, o que funcionou e ações preventivas com dono.' },
        { id: 'b', text: 'Apenas o nome do desenvolvedor que fez o último commit.' },
        { id: 'c', text: 'Capturas de tela sem explicação nem plano de ação.' },
      ],
      correctOptionId: 'a',
      explanation:
        'A linha do tempo e ações concretas com prazo transformam incidentes caros em resiliência operacional.',
    },
    {
      conceptId: 'post-mortem',
      statement: 'Por que a técnica dos "5 Porquês" é útil durante um post-mortem?',
      options: [
        { id: 'a', text: 'Ajuda a ir além do sintoma imediato até identificar fragilidades de processo, automação ou monitoramento.' },
        { id: 'b', text: 'Serve para interrogar funcionários até alguém pedir demissão.' },
        { id: 'c', text: 'Obriga o time a escrever cinco documentos duplicados.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Investigar causas profundas evita correções superficiais que deixam a mesma falha ocorrer novamente.',
    },
    {
      conceptId: 'post-mortem',
      statement: 'O que garante que as ações definidas em um post-mortem sejam realmente executadas?',
      options: [
        { id: 'a', text: 'Transformar ações prioritárias em itens reais no backlog com responsável, prioridade e acompanhamento.' },
        { id: 'b', text: 'Deixar todas como "bom ter algum dia" fora de qualquer quadro.' },
        { id: 'c', text: 'Esperar o próximo incidente igual acontecer para lembrar.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Sem entrar no fluxo real de trabalho do time, aprendizados de post-mortem ficam só no papel.',
    },
    {
      conceptId: 'gestao-conhecimento',
      statement: 'Por que a Gestão do Conhecimento é crítica em startups e equipes de projeto?',
      options: [
        { id: 'a', text: 'Evita dependência de "heróis individuais", acelera onboarding e preserva o porquê das decisões.' },
        { id: 'b', text: 'Serve apenas para cumprir formalidade sem uso prático.' },
        { id: 'c', text: 'Substitui completamente a comunicação entre colegas.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Quando o conhecimento sai apenas da cabeça das pessoas para uma base viva, o time escala com segurança.',
    },
    {
      conceptId: 'gestao-conhecimento',
      statement: 'O que torna uma base de conhecimento (wiki/Confluence/Notion) realmente utilizada pela equipe?',
      options: [
        { id: 'a', text: 'Estrutura clara e pesquisável, documentos concisos, donos definidos e atualização no fluxo de trabalho.' },
        { id: 'b', text: 'Milhares de páginas desatualizadas sem índice nem dono.' },
        { id: 'c', text: 'Restringir leitura apenas à liderança.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Documentação confiável e fácil de achar economiza horas de perguntas repetidas no chat.',
    },
    {
      conceptId: 'gestao-conhecimento',
      statement: 'Para que servem os ADRs (Architecture Decision Records) ou registros de decisão de produto?',
      options: [
        { id: 'a', text: 'Registrar o contexto, as alternativas avaliadas e os motivos de uma escolha importante no momento em que foi feita.' },
        { id: 'b', text: 'Substituir contratos com fornecedores.' },
        { id: 'c', text: 'Listar apenas tarefas concluídas no dia.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Entender os trade-offs passados impede que o time refaça debates antigos ou quebre premissas sem saber.',
    },
    {
      conceptId: 'pivot',
      statement: 'O que diferencia um "Pivot" estratégico de simplesmente desistir ou mudar tudo por impulso?',
      options: [
        { id: 'a', text: 'É uma mudança estruturada de uma hipótese do modelo de negócio guiada por evidências de aprendizado.' },
        { id: 'b', text: 'É trocar de ideia toda segunda-feira sem falar com clientes.' },
        { id: 'c', text: 'É encerrar definitivamente as atividades da empresa.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Ao pivotar, a startup mantém um pé no aprendizado validado enquanto testa um novo vetor de crescimento.',
    },
    {
      conceptId: 'pivot',
      statement: 'Qual é um exemplo de "Pivot de Segmento de Clientes" (Customer Segment Pivot)?',
      options: [
        { id: 'a', text: 'Perceber que o produto resolve uma dor muito maior para clínicas médicas do que para academias e redirecionar o foco.' },
        { id: 'b', text: 'Mudar apenas a fonte do logotipo mantendo o mesmo público sem tração.' },
        { id: 'c', text: 'Aumentar o gasto em anúncios ignorando baixa retenção.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Às vezes a solução entrega valor real, mas para um perfil de cliente diferente do imaginado inicialmente.',
    },
    {
      conceptId: 'pivot',
      statement: 'Qual sinal costuma indicar que chegou a hora de considerar seriamente um pivot?',
      options: [
        { id: 'a', text: 'Múltiplos experimentos bem executados não melhoram retenção, engajamento ou economia unitária do modelo atual.' },
        { id: 'b', text: 'Um único cliente pediu uma alteração visual na primeira semana.' },
        { id: 'c', text: 'O produto está crescendo organicamente com alta retenção e receita.' },
      ],
      correctOptionId: 'a',
      explanation:
        'Quando os experimentos mostram estagnação persistente nos motores de valor, perseverar sem mudar queima runway.',
    },
  ],
};

function buildRotatedVariants(moduleSlug: string, pool: PoolQuestion[]): AssessmentVariantDoc[] {
  const variants: AssessmentVariantDoc[] = [];

  for (let vIdx = 0; vIdx < 10; vIdx += 1) {
    const questions: AssessmentQuestionDoc[] = [];
    const stride = (vIdx % 3) + 1;

    const pickedIndices = new Set<number>();
    let cursor = (vIdx * 3) % pool.length;
    while (pickedIndices.size < ASSESSMENT_QUESTIONS_COUNT) {
      if (!pickedIndices.has(cursor)) {
        pickedIndices.add(cursor);
      }
      cursor = (cursor + stride) % pool.length;
      if (pickedIndices.has(cursor)) {
        cursor = (cursor + 1) % pool.length;
      }
    }

    Array.from(pickedIndices).forEach((qPoolIdx, qOrder) => {
      const source = pool[qPoolIdx];
      // Rotaciona ordem das opções de forma determinística por variante para evitar padrão fixo na letra "A"
      const shift = (vIdx + qOrder) % source.options.length;
      const rotatedTexts = source.options.map(
        (_, idx) => source.options[(idx + shift) % source.options.length],
      );
      const letterIds = ['a', 'b', 'c'];
      const mappedOptions = rotatedTexts.map((opt, idx) => ({
        id: letterIds[idx],
        text: opt.text,
      }));
      const newCorrectIdx = rotatedTexts.findIndex((opt) => opt.id === source.correctOptionId);

      questions.push({
        id: `${moduleSlug}-v${vIdx + 1}-q${qOrder + 1}`,
        statement: source.statement,
        conceptId: source.conceptId,
        options: mappedOptions,
        correctOptionId: letterIds[newCorrectIdx >= 0 ? newCorrectIdx : 0],
        explanation: source.explanation,
      });
    });

    variants.push({
      variantId: `v${vIdx + 1}`,
      questions,
    });
  }

  return variants;
}

export function buildSeedAssessmentBanks(): Array<{
  moduleSlug: string;
  variants: AssessmentVariantDoc[];
}> {
  return Object.entries(QUESTION_POOLS_BY_SLUG).map(([moduleSlug, pool]) => ({
    moduleSlug,
    variants: buildRotatedVariants(moduleSlug, pool),
  }));
}
