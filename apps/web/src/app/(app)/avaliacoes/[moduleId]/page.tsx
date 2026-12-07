'use client';

import { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ModuleStatus } from '@pegeps/domain';
import { useAuth } from '@/providers/AuthProvider';
import { useActiveTrail } from '@/features/trail/hooks/useActiveTrail';
import { assessmentService } from '@/features/assessment/services/assessment.service';
import { AssessmentQuiz } from '@/features/assessment/components/AssessmentQuiz';
import { AssessmentResultCard } from '@/features/assessment/components/AssessmentResultCard';
import { AssessmentReviewView } from '@/features/assessment/components/AssessmentReviewView';
import { Stepper } from '@/components/ui/Stepper';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { extractErrorMessage } from '@/lib/utils';

type Phase = 'quiz' | 'result';

interface AssessmentModulePageProps {
  params: Promise<{ moduleId: string }>;
}

const STEPS = ['Estudo', 'Avaliação', 'Próximo módulo'];

export default function AssessmentModulePage({ params }: AssessmentModulePageProps) {
  const { moduleId } = use(params);
  const { user } = useAuth();
  const [phase, setPhase] = useState<Phase>('quiz');
  const [submitError, setSubmitError] = useState('');
  const queryClient = useQueryClient();

  const firstName = user?.name?.trim().split(/\s+/)[0] ?? '';

  const {
    data: trailData,
    isLoading: trailLoading,
    error: trailError,
  } = useActiveTrail();

  const mod = trailData?.modules.find((m) => m.moduleId === moduleId);
  const isConcluded = mod?.status === ModuleStatus.Concluido;
  const isUnlocked = mod?.status === ModuleStatus.Desbloqueado;
  const isLocked = mod?.status === ModuleStatus.Bloqueado;
  const isReviewMode = isConcluded && phase !== 'result';

  const {
    data: startData,
    isLoading: startLoading,
    error: startError,
    refetch: refetchStart,
  } = useQuery({
    queryKey: ['assessment-start', moduleId],
    queryFn: () => assessmentService.start(moduleId),
    enabled: Boolean(isUnlocked && phase === 'quiz'),
    staleTime: 0,
  });

  const {
    data: reviewData,
    isLoading: reviewLoading,
    error: reviewError,
  } = useQuery({
    queryKey: ['assessment-review', moduleId],
    queryFn: () => assessmentService.review(moduleId),
    enabled: Boolean(isReviewMode),
  });

  const submitMutation = useMutation({
    mutationFn: (answers: Array<{ questionId: string; selectedOptionId: string }>) => {
      if (!startData) throw new Error('Avaliação não carregada');
      return assessmentService.submit(moduleId, {
        variantId: startData.variantId,
        answers,
      });
    },
    onSuccess: () => {
      setSubmitError('');
      queryClient.invalidateQueries({ queryKey: ['active-trail'] });
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      queryClient.invalidateQueries({ queryKey: ['assessment-review', moduleId] });
      setPhase('result');
    },
    onError: (err) => setSubmitError(extractErrorMessage(err)),
  });

  if (trailLoading) {
    return (
      <div className="flex flex-col gap-6" aria-live="polite" aria-label="Carregando avaliação">
        <SkeletonCard lines={5} />
      </div>
    );
  }

  if (trailError) {
    return (
      <Card>
        <h1 className="text-lg font-bold text-brand-text mb-2">Avaliação indisponível</h1>
        <p role="alert" className="text-sm text-red-700 mb-4">
          {extractErrorMessage(trailError) || 'Não foi possível carregar os dados da sua trilha.'}
        </p>
        <Link href="/avaliacoes">
          <Button variant="secondary" size="sm">← Voltar às avaliações</Button>
        </Link>
      </Card>
    );
  }

  if (trailData && !mod) {
    notFound();
  }

  if (isLocked) {
    return (
      <Card>
        <h1 className="text-lg font-bold text-brand-text mb-2">Avaliação bloqueada</h1>
        <p role="alert" className="text-sm text-gray-600 mb-4">
          Conclua a avaliação do módulo anterior para desbloquear <strong>{mod?.title}</strong>.
        </p>
        <Link href="/avaliacoes">
          <Button variant="secondary" size="sm">← Voltar às avaliações</Button>
        </Link>
      </Card>
    );
  }

  if (phase === 'result' && submitMutation.data) {
    const currentStep = submitMutation.data.passed ? 2 : 1;
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-white border-b border-brand-100 -mx-4 sm:-mx-8 -mt-8 px-4 sm:px-8 py-3">
          <div className="max-w-md mx-auto">
            <Stepper steps={STEPS} current={currentStep} ariaLabel="Etapas da avaliação" />
          </div>
        </div>

        {!submitMutation.data.passed && (
          <div>
            <Link href="/avaliacoes">
              <Button variant="ghost" size="sm">← Avaliações</Button>
            </Link>
          </div>
        )}

        <AssessmentResultCard
          result={submitMutation.data}
          firstName={firstName}
          onRetry={async () => {
            submitMutation.reset();
            setSubmitError('');
            await refetchStart();
            setPhase('quiz');
          }}
        />
      </div>
    );
  }

  if (isReviewMode) {
    if (reviewLoading) {
      return (
        <div className="flex flex-col gap-6" aria-live="polite" aria-label="Carregando revisão da avaliação">
          <SkeletonCard lines={5} />
        </div>
      );
    }

    if (reviewError || !reviewData) {
      return (
        <Card>
          <h1 className="text-lg font-bold text-brand-text mb-2">Revisão indisponível</h1>
          <p role="alert" className="text-sm text-red-700 mb-4">
            {extractErrorMessage(reviewError) ||
              'Não foi possível carregar os detalhes desta avaliação.'}
          </p>
          <Link href="/avaliacoes">
            <Button variant="secondary" size="sm">← Voltar às avaliações</Button>
          </Link>
        </Card>
      );
    }

    return (
      <div className="flex flex-col gap-6">
        <div className="bg-white border-b border-brand-100 -mx-4 sm:-mx-8 -mt-8 px-4 sm:px-8 py-3">
          <div className="max-w-md mx-auto">
            <Stepper steps={STEPS} current={2} ariaLabel="Etapas da avaliação" />
          </div>
        </div>

        <div>
          <Link href="/avaliacoes">
            <Button variant="ghost" size="sm">← Avaliações</Button>
          </Link>
        </div>

        <AssessmentReviewView review={reviewData} />
      </div>
    );
  }

  if (startLoading) {
    return (
      <div className="flex flex-col gap-6" aria-live="polite" aria-label="Carregando avaliação">
        <SkeletonCard lines={5} />
      </div>
    );
  }

  if (startError || !startData) {
    return (
      <Card>
        <h1 className="text-lg font-bold text-brand-text mb-2">Avaliação indisponível</h1>
        <p role="alert" className="text-sm text-red-700 mb-4">
          {extractErrorMessage(startError) ||
            'Esta avaliação não está disponível. Verifique se este módulo está desbloqueado.'}
        </p>
        <Link href="/avaliacoes">
          <Button variant="secondary" size="sm">← Voltar às avaliações</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white border-b border-brand-100 -mx-4 sm:-mx-8 -mt-8 px-4 sm:px-8 py-3">
        <div className="max-w-md mx-auto">
          <Stepper steps={STEPS} current={1} ariaLabel="Etapas da avaliação" />
        </div>
      </div>

      <div>
        <Link href="/avaliacoes">
          <Button variant="ghost" size="sm">← Avaliações</Button>
        </Link>
      </div>

      <AssessmentQuiz
        questions={startData.questions}
        moduleTitle={startData.moduleTitle}
        onComplete={(answers) => submitMutation.mutate(answers)}
        onBack={() => {
          window.history.back();
        }}
        isSubmitting={submitMutation.isPending}
        submitError={submitError}
      />
    </div>
  );
}
