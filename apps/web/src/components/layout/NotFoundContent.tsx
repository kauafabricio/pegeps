'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { OnboardingStep } from '@pegeps/domain';
import { ArrowLeftIcon, HomeIcon } from '@heroicons/react/24/solid';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { useAuth } from '@/providers/AuthProvider';

export function NotFoundContent() {
  const { user } = useAuth();
  const router = useRouter();

  let primaryHref = '/cadastro';
  let primaryLabel = 'Ir para o início';

  if (user) {
    if (user.onboardingStep === OnboardingStep.Done) {
      primaryHref = '/trilha';
      primaryLabel = 'Ir para minha trilha';
    } else if (user.onboardingStep === OnboardingStep.Trail) {
      primaryHref = '/escolher-trilha';
      primaryLabel = 'Escolher minha trilha';
    } else {
      primaryHref = '/diagnostico';
      primaryLabel = 'Continuar diagnóstico';
    }
  }

  const isAppReady = user?.onboardingStep === OnboardingStep.Done;

  return (
    <Card className="w-full max-w-2xl mx-auto p-6 sm:p-10 border border-brand-100 relative overflow-hidden">
      {/* Decorative rings matching Pegeps visual language */}
      <div
        aria-hidden="true"
        className="hidden sm:block w-24 h-24 rounded-full border-2 border-brand-200 absolute -top-10 -right-10 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block w-16 h-16 rounded-full bg-peach absolute -bottom-6 -left-6 pointer-events-none"
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        <Badge variant="orange" className="mb-4">
          <Icon name="info-orange" size={14} />
          Erro 404
        </Badge>

        <div className="bg-peach rounded-3xl px-8 py-5 mb-6 flex items-center justify-center gap-6 w-full max-w-md">
          <span
            aria-hidden="true"
            className="text-6xl sm:text-7xl font-black tracking-tight text-brand-500 leading-none select-none"
          >
            404
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/tom-center.png"
            alt="Tutor Tom procurando o caminho"
            className="w-20 h-24 object-contain flex-shrink-0"
          />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-brand-text mb-2">
          Página não encontrada
        </h1>
        <p className="text-sm sm:text-base text-gray-600 max-w-md mb-8 leading-relaxed">
          Parece que este caminho não faz parte do seu mapa. Verifique o endereço ou volte para
          continuar sua trilha de estudos.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 w-full">
          <Link href={primaryHref}>
            <Button size="md">
              <HomeIcon className="w-4 h-4" aria-hidden="true" />
              {primaryLabel}
            </Button>
          </Link>

          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => {
              if (window.history.length > 1) {
                router.back();
              } else {
                router.push(primaryHref);
              }
            }}
          >
            <ArrowLeftIcon className="w-4 h-4" aria-hidden="true" />
            Voltar
          </Button>
        </div>

        {isAppReady && (
          <nav
            aria-label="Atalhos úteis"
            className="mt-6 pt-5 border-t border-brand-100 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-brand-700"
          >
            <Link href="/tutor" className="hover:underline">
              Conversar com o Tutor Tom
            </Link>
            <Link href="/avaliacoes" className="hover:underline">
              Ver avaliações
            </Link>
            <Link href="/adaptar-trilha" className="hover:underline">
              Adaptar trilha
            </Link>
          </nav>
        )}
      </div>
    </Card>
  );
}
