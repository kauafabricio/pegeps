'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/utils';
import type { AssessmentReviewResponse } from '../services/assessment.service';

interface AssessmentReviewViewProps {
  review: AssessmentReviewResponse;
}

type QuestionFilter = 'all' | 'correct' | 'incorrect';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

function formatCompletedDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function AssessmentReviewView({ review }: AssessmentReviewViewProps) {
  const [filter, setFilter] = useState<QuestionFilter>('all');

  const incorrectCount = review.questions.filter((q) => !q.isCorrect).length;
  const completedDate = formatCompletedDate(review.completedAt);

  const visibleQuestions = review.questions
    .map((q, idx) => ({ question: q, index: idx }))
    .filter(({ question }) => {
      if (filter === 'correct') return question.isCorrect;
      if (filter === 'incorrect') return !question.isCorrect;
      return true;
    });

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-1"
        >
          <Icon name="seal" size={24} />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-green mb-1">
            Revisão da avaliação
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-brand-text mb-1">
            {review.moduleTitle}
          </h1>
          <p className="text-sm text-gray-600">
            Revise suas respostas, o gabarito e a explicação de cada questão desta avaliação
            concluída
            {completedDate ? ` em ${completedDate}` : ''}.
          </p>
        </div>
      </div>

      {/* 2-column score + concepts summary */}
      <div className="grid md:grid-cols-[260px_1fr] gap-5">
        <Card className="border border-gray-200 flex flex-col justify-between p-6">
          <div>
            <Badge variant="success" className="mb-5 border-0 bg-emerald-50">
              ✓ Módulo concluído
            </Badge>
            <p className="text-5xl font-black text-brand-green mb-2">
              {review.scorePercentage}%
            </p>
            <p className="text-sm font-bold text-brand-text mb-1">
              {review.correctCount} de {review.totalQuestions} respostas corretas
            </p>
            <p className="text-xs text-gray-500">
              {review.attemptsCount === 1
                ? 'Aprovada na 1ª tentativa'
                : `Aprovada após ${review.attemptsCount} tentativas`}
            </p>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed mt-4 pt-3 border-t border-gray-100">
            Critério mínimo de aprovação: {review.passThreshold} de {review.totalQuestions}.
          </p>
        </Card>

        <Card className="border border-gray-200 p-6">
          <h2 className="text-base font-black text-brand-text mb-4">
            Desempenho por conceito
          </h2>
          {review.conceptFeedback.length > 0 ? (
            <ul className="flex flex-col gap-4">
              {review.conceptFeedback.map((topic) => (
                <li key={topic.id} className="flex items-start gap-3">
                  <span aria-hidden="true" className="mt-0.5 flex-shrink-0">
                    <Icon name={topic.demonstrated ? 'concluido' : 'dashed'} size={20} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-sm font-bold text-brand-text">{topic.name}</span>
                      {topic.total > 0 && (
                        <span
                          className={cn(
                            'text-xs font-semibold',
                            topic.demonstrated ? 'text-brand-green' : 'text-brand-700',
                          )}
                        >
                          {topic.correct}/{topic.total} acertos
                        </span>
                      )}
                    </div>
                    {topic.feedback && (
                      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                        {topic.feedback}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-600">
              Você atingiu a pontuação necessária para concluir {review.moduleTitle}.
            </p>
          )}
        </Card>
      </div>

      {/* Questions breakdown */}
      <section aria-labelledby="questions-review-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 id="questions-review-heading" className="text-lg font-black text-brand-text">
            Questões e gabarito ({review.questions.length})
          </h2>

          {incorrectCount > 0 && (
            <div role="group" aria-label="Filtrar questões" className="flex items-center gap-2 flex-wrap">
              {(
                [
                  { id: 'all', label: `Todas (${review.questions.length})` },
                  { id: 'correct', label: `Acertos (${review.correctCount})` },
                  { id: 'incorrect', label: `Erros (${incorrectCount})` },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(tab.id)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors',
                      active
                        ? 'bg-brand-500 text-white'
                        : 'bg-white border border-gray-200 text-brand-text hover:bg-peach hover:border-brand-300',
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <ol className="flex flex-col gap-4">
          {visibleQuestions.map(({ question, index }) => (
            <li key={question.questionId}>
              <Card className="p-6 border border-gray-200">
                <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
                  <span className="text-xs font-bold text-brand-700 uppercase tracking-wider">
                    Questão {index + 1} • {question.conceptName}
                  </span>
                  <Badge variant={question.isCorrect ? 'success' : 'orange'}>
                    {question.isCorrect ? (
                      <>
                        <CheckCircleIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        Você acertou
                      </>
                    ) : (
                      <>
                        <XCircleIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        Você errou
                      </>
                    )}
                  </Badge>
                </div>

                <h3 className="text-base font-bold text-brand-text mb-4 leading-snug">
                  {question.statement}
                </h3>

                <ul className="flex flex-col gap-2.5 mb-4" aria-label={`Opções da questão ${index + 1}`}>
                  {question.options.map((opt, optIdx) => {
                    const isSelected = opt.id === question.selectedOptionId;
                    const isCorrectOption = opt.id === question.correctOptionId;

                    let rowStyle = 'border-gray-200 bg-white text-brand-text';
                    if (isCorrectOption) {
                      rowStyle = 'border-brand-green bg-emerald-50/70 text-brand-text';
                    } else if (isSelected && !question.isCorrect) {
                      rowStyle = 'border-red-300 bg-red-50/80 text-brand-text';
                    }

                    return (
                      <li
                        key={opt.id}
                        className={cn(
                          'w-full px-4 py-3 rounded-2xl border-2 text-sm flex items-center gap-3',
                          rowStyle,
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold flex-shrink-0',
                            isCorrectOption
                              ? 'bg-brand-green text-white'
                              : isSelected
                                ? 'bg-red-600 text-white'
                                : 'bg-gray-100 text-gray-700 border border-gray-200',
                          )}
                        >
                          {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                        </span>
                        <span className="flex-1 font-medium">{opt.text}</span>
                        <div className="flex items-center gap-1.5 flex-shrink-0 flex-wrap justify-end">
                          {isSelected && (
                            <span
                              className={cn(
                                'text-[11px] font-bold px-2.5 py-0.5 rounded-full',
                                question.isCorrect
                                  ? 'bg-emerald-100 text-brand-green'
                                  : 'bg-red-100 text-red-700',
                              )}
                            >
                              Sua resposta
                            </span>
                          )}
                          {isCorrectOption && !isSelected && (
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-brand-green">
                              Resposta correta
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="bg-peach border border-brand-200 rounded-2xl px-4 py-3 flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-0.5 flex-shrink-0">
                    <Icon name="info-orange" size={16} />
                  </span>
                  <div className="text-xs leading-relaxed text-brand-text">
                    <span className="font-bold text-brand-700">Explicação: </span>
                    {question.explanation}
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      {/* Bottom actions */}
      <div className="flex items-center justify-between gap-3 flex-wrap pt-2">
        <Link href="/avaliacoes">
          <Button variant="secondary" size="md">← Voltar às avaliações</Button>
        </Link>
        <div className="flex items-center gap-3 flex-wrap">
          <Link href={`/trilha/${review.moduleSlug}`}>
            <Button variant="outline" size="md">Estudar com o Tom</Button>
          </Link>
          <Link href="/trilha">
            <Button size="md">Ver minha trilha →</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
