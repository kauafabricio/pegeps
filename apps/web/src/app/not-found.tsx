import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { NotFoundContent } from '@/components/layout/NotFoundContent';

export const metadata: Metadata = {
  title: 'Página não encontrada (404) — Pegeps',
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main
        id="main-content"
        className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12"
      >
        <NotFoundContent />
      </main>
      <footer className="border-t border-brand-100 py-4 text-center text-xs text-brand-accent">
        Pegeps © {new Date().getFullYear()} — Gestão de projetos para startups
      </footer>
    </div>
  );
}
