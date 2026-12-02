import type { ComponentType, SVGProps } from 'react';
import {
  BookmarkIcon,
  BookmarkSquareIcon,
  BookOpenIcon,
  DocumentTextIcon,
  FilmIcon,
  MicrophoneIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/solid';

export const STARTUP_STAGE_LABELS: Record<string, string> = {
  ideacao: 'Ideação',
  validacao: 'Validação',
  tracao: 'Tração',
  escala: 'Escala',
};

export const LEARNING_STYLE_LABELS: Record<string, string> = {
  visual: 'Visual — vídeos e mapas mentais',
  leitura: 'Leitura e escrita',
  auditivo: 'Auditivo',
  pratico: 'Prático',
};

export const MODULE_STATUS_LABELS: Record<string, string> = {
  concluido: 'Concluído',
  desbloqueado: 'Desbloqueado',
  bloqueado: 'Bloqueado',
};

type SolidIconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export const MATERIAL_TYPE_ICONS: Record<string, SolidIconComponent> = {
  video: FilmIcon,
  article: DocumentTextIcon,
  book: BookmarkSquareIcon,
  reading: BookOpenIcon,
  platform: WrenchScrewdriverIcon,
  podcast: MicrophoneIcon,
};

export const DEFAULT_MATERIAL_TYPE_ICON: SolidIconComponent = BookmarkIcon;
