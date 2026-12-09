import type { Metadata } from 'next';
import { LandingPage } from '@/features/landing/components/LandingPage';

export const metadata: Metadata = {
  title: 'pegeps: gestão de projetos para startups',
  description:
    'Aprenda a gerir projetos no seu ritmo. Uma trilha de estudo interativa com a realidade da sua startup.',
};

export default function HomePage() {
  return <LandingPage />;
}
