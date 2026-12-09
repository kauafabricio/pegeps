'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/providers/AuthProvider';
import styles from './LandingPage.module.css';

interface TrailPreviewModule {
  title: string;
  topics: string[];
}

const TRAIL_MODULES: TrailPreviewModule[] = [
  {
    title: 'Estratégia e discovery',
    topics: ['Validação de hipóteses', 'MVP', 'Product-market fit', 'OKRs'],
  },
  {
    title: 'Metodologias',
    topics: ['Scrum', 'Kanban', 'Lean Startup', 'Shape Up'],
  },
  {
    title: 'Priorização e roadmap',
    topics: ['RICE', 'MoSCoW', 'Backlog', 'Roadmap'],
  },
  {
    title: 'Pessoas e cultura',
    topics: ['Feedback', 'Rituais', 'Comunicação assíncrona'],
  },
  {
    title: 'Métricas e riscos',
    topics: ['North Star', 'Burn rate', 'Velocity', 'Gestão de riscos'],
  },
];

interface QuizOption {
  letter: string;
  label: string;
  isCorrect: boolean;
}

const QUIZ_OPTIONS: QuizOption[] = [
  {
    letter: 'A',
    label: 'Incluir na hora, para não desagradar o cliente.',
    isCorrect: false,
  },
  {
    letter: 'B',
    label: 'Avaliar impacto no objetivo e no prazo antes de decidir.',
    isCorrect: true,
  },
  {
    letter: 'C',
    label: 'Recusar, porque o planejamento nunca muda.',
    isCorrect: false,
  },
];

const STEPS = [
  {
    size: 56,
    title: '1. Responda 3 perguntas',
    description: 'Sem nota de aprovação. Só o seu ponto de partida.',
  },
  {
    size: 88,
    title: '2. Escolha sua trilha',
    description: 'A recomendada para você ou a padrão iniciante.',
  },
  {
    size: 128,
    title: '3. Desbloqueie módulos',
    description: 'Estude, acerte 7 de 10 e avance.',
  },
];

type StudyPreference = 'Assistindo' | 'Lendo' | null;

const HIGH_CONTRAST_STORAGE_KEY = 'hc';

export function LandingPage() {
  const { user, isLoading } = useAuth();
  const [highContrast, setHighContrast] = useState(false);
  const [selectedQuizIndex, setSelectedQuizIndex] = useState<number | null>(null);
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [studyPreference, setStudyPreference] = useState<StudyPreference>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(HIGH_CONTRAST_STORAGE_KEY) === '1') {
        setHighContrast(true);
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('hc', highContrast);
    return () => {
      document.documentElement.classList.remove('hc');
    };
  }, [highContrast]);

  function toggleHighContrast() {
    setHighContrast((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(HIGH_CONTRAST_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }

  const isLoggedOut = !isLoading && !user;
  const specialistHref = isLoggedOut ? '/cadastro' : '/adaptar-trilha#especialista';
  const aiAdaptHref = isLoggedOut ? '/cadastro' : '/adaptar-trilha#ia';

  const quizFeedback =
    selectedQuizIndex === null
      ? 'Escolha uma opção.'
      : QUIZ_OPTIONS[selectedQuizIndex].isCorrect
        ? '✓ Isso! Mudanças entram depois de avaliar o impacto.'
        : 'Quase. Antes de decidir, avalie o impacto no objetivo e no prazo.';

  const activeModule = TRAIL_MODULES[activeModuleIndex];

  const tomReply =
    studyPreference === 'Lendo'
      ? 'Ótimo. Vou separar artigos e livros do seu módulo.'
      : studyPreference === 'Assistindo'
        ? 'Ótimo. Vou separar vídeos do seu módulo.'
        : '';

  return (
    <div className={`${styles.landing} ${highContrast ? styles.hc : ''}`}>
      <header className={styles.header}>
        <div className={`${styles.inner} ${styles.headerInner}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/pegeps-logo.png" alt="pegeps" className={styles.logoImg} />

          <nav className={styles.nav} aria-label="Navegação principal">
            <a href="#trilha" className={`${styles.navLink} ${styles.landingLink}`}>
              Ver a trilha
            </a>
            <button
              type="button"
              className={styles.sec}
              aria-pressed={highContrast}
              onClick={toggleHighContrast}
            >
              {highContrast ? '◐ Versão padrão' : '◐ Alto contraste'}
            </button>
            <Link href="/cadastro" className={styles.btn}>
              Criar conta
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content">
        {/* Hero */}
        <section className={styles.section}>
          <div className={`${styles.inner} ${styles.split}`}>
            <div
              className={styles.poster}
              role="img"
              aria-label="Interaja, contextualize, adapte, estude, gerencie."
            >
              <i className={styles.posterCircle} style={{ left: 69, top: 117 }} />
              <i
                className={`${styles.posterCircle} ${styles.posterRing}`}
                style={{ left: 110, top: 300 }}
              />
              <i
                className={`${styles.posterCircle} ${styles.posterRing}`}
                style={{ right: 63, top: 405 }}
              />
              <i className={styles.posterCircle} style={{ left: 217, bottom: 17 }} />
              <span>interaja.</span>
              <span>contextualize.</span>
              <span>adapte.</span>
              <span>estude.</span>
              <span>gerencie.</span>
            </div>

            <div>
              <h1>Aprenda a gerir projetos no seu ritmo.</h1>
              <p className={`${styles.mut} ${styles.heroLead}`}>
                Uma trilha de estudo com a realidade da sua startup.
              </p>
              <Link href="/cadastro" className={styles.btn}>
                Criar conta e começar →
              </Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className={`${styles.section} ${styles.o}`}>
          <div className={styles.inner}>
            <h2>Pare de estudar no escuro.</h2>
            <p className={styles.mut}>
              Em startup se aprende fazendo. A pegeps mostra o que estudar agora.
            </p>
            <ol className={styles.steps}>
              {STEPS.map((step) => (
                <li key={step.title}>
                  <span
                    aria-hidden="true"
                    className={styles.stepCircle}
                    style={{ width: step.size, height: step.size }}
                  />
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Interactive Quiz */}
        <section className={styles.section}>
          <div className={`${styles.inner} ${styles.split}`}>
            <div>
              <h2>E na sua equipe, o que você faria?</h2>
              <p className={styles.mut}>Teste uma situação comum na gestão de projetos.</p>
            </div>

            <div className={`${styles.card} ${styles.quiz}`}>
              <small className={styles.quizTag}>Situação • Gestão de escopo</small>
              <h3 className={styles.quizTitle}>
                No meio de um ciclo, um cliente pede uma funcionalidade nova. Qual o melhor próximo
                passo?
              </h3>
              {QUIZ_OPTIONS.map((option, idx) => (
                <button
                  key={option.letter}
                  type="button"
                  aria-pressed={selectedQuizIndex === idx}
                  onClick={() => setSelectedQuizIndex(idx)}
                >
                  <i aria-hidden="true">{option.letter}</i>
                  {option.label}
                </button>
              ))}
              <p className={styles.feedback} role="status">
                {quizFeedback}
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Trail */}
        <section className={`${styles.section} ${styles.b}`} id="trilha">
          <div className={styles.inner}>
            <h2>Sua trilha é um jogo.</h2>
            <p className={styles.mut}>Toque em um número para ver os conteúdos.</p>
            <div className={styles.map}>
              <ol className={styles.path}>
                {TRAIL_MODULES.map((mod, idx) => (
                  <li key={mod.title}>
                    <button
                      type="button"
                      aria-pressed={activeModuleIndex === idx}
                      onClick={() => setActiveModuleIndex(idx)}
                    >
                      <i aria-hidden="true">{idx + 1}</i>
                      <span>{mod.title}</span>
                    </button>
                  </li>
                ))}
              </ol>

              <div className={styles.panel} aria-live="polite">
                <h3>{activeModule.title}</h3>
                <p>
                  {activeModuleIndex === 0
                    ? 'Aberto. É aqui que você começa.'
                    : 'Bloqueado. Conclua o módulo anterior.'}
                </p>
                <ul>
                  {activeModule.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Tutor Tom */}
        <section className={styles.section}>
          <div className={`${styles.inner} ${styles.split}`}>
            <div>
              <h2>Não sabe o que estudar?</h2>
              <p className={styles.mut}>
                O Tutor Tom indica materiais do seu módulo. É só tocar em um botão.
              </p>
            </div>

            <div className={styles.card}>
              <div className={styles.tom}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/tom-center.png" alt="Tom, o tutor" className={styles.tomimg} />
                <p className={styles.bubble}>Como você gosta mais de estudar?</p>
              </div>
              <div className={styles.chips}>
                <button
                  type="button"
                  className={styles.sec}
                  aria-pressed={studyPreference === 'Assistindo'}
                  onClick={() => setStudyPreference('Assistindo')}
                >
                  Assistindo
                </button>
                <button
                  type="button"
                  className={styles.sec}
                  aria-pressed={studyPreference === 'Lendo'}
                  onClick={() => setStudyPreference('Lendo')}
                >
                  Lendo
                </button>
              </div>
              <p className={styles.reply} role="status">
                {tomReply}
              </p>
            </div>
          </div>
        </section>

        {/* Adapt Trail */}
        <section className={`${styles.section} ${styles.o}`}>
          <div className={styles.inner}>
            <h2>Adapte sua trilha.</h2>
            <p className={styles.mut}>Sua realidade mudou? Seu estudo muda junto.</p>
            <div className={styles.two}>
              <div className={`${styles.card} ${styles.spec}`}>
                <h3>Consultoria com especialista em gestão de projetos</h3>
                <p>
                  Serviço pago, para dar um passo maior na carreira. As instruções chegam por
                  e-mail.
                </p>
                <Link href={specialistHref} prefetch={false} className={`${styles.btn} ${styles.y}`}>
                  Contratar especialista →
                </Link>
              </div>
              <div className={styles.card}>
                <h3>Conte sua realidade e a IA monta a trilha</h3>
                <p>Grátis, a cada 7 dias. Envie seu contexto, objetivos e dores.</p>
                <Link href={aiAdaptHref} prefetch={false} className={styles.btn}>
                  Adaptar trilha →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className={`${styles.section} ${styles.end} ${styles.b}`} id="comecar">
          <div className={styles.inner}>
            <h2>Comece de onde você está.</h2>
            <p className={styles.mut}>Crie sua conta com nome, e-mail e senha.</p>
            <Link href="/cadastro" className={styles.btn}>
              Criar conta grátis →
            </Link>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.inner}>
          pegeps. Aprender a gerir projetos no seu ritmo, com a sua realidade.
        </div>
      </footer>
    </div>
  );
}
