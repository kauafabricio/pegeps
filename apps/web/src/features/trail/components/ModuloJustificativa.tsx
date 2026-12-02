'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { LightBulbIcon } from '@heroicons/react/24/solid';
import { cn, stripEmojis } from '@/lib/utils';

interface ModuloJustificativaProps {
  justificativa?: string | null;
  moduleTitle: string;
  align?: 'left' | 'right';
  placement?: 'top' | 'bottom';
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function ModuloJustificativa({
  justificativa,
  moduleTitle,
  align = 'right',
  placement = 'bottom',
  onOpenChange,
  className,
}: ModuloJustificativaProps) {
  const text = justificativa ? stripEmojis(justificativa) : '';
  const [isPinned, setIsPinned] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  const popoverId = useId();

  onOpenChangeRef.current = onOpenChange;
  const isOpen = Boolean(text) && (isPinned || isHovered);

  useEffect(() => {
    onOpenChangeRef.current?.(isOpen);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsPinned(false);
        setIsHovered(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        const focusInside =
          containerRef.current?.contains(document.activeElement) ?? false;
        setIsPinned(false);
        setIsHovered(false);
        if (focusInside) {
          triggerRef.current?.focus();
        }
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!text) {
    return null;
  }

  function handleTriggerClick() {
    if (isPinned) {
      setIsPinned(false);
      setIsHovered(false);
      return;
    }
    setIsPinned(true);
  }

  return (
    <div
      ref={containerRef}
      className={cn('relative inline-flex', className)}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          setIsHovered(true);
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') {
          setIsHovered(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={handleTriggerClick}
        aria-label={`Ver justificativa do módulo ${moduleTitle}`}
        aria-expanded={isOpen}
        aria-controls={popoverId}
        className={cn(
          'inline-flex items-center justify-center w-7 h-7 rounded-full border text-xs leading-none transition-colors duration-150 focus-visible:outline focus-visible:outline-3 focus-visible:outline-brand-500',
          isOpen
            ? 'bg-peach border-brand-500 text-brand-700'
            : 'bg-white/90 border-brand-200 text-brand-text hover:bg-peach hover:border-brand-300',
        )}
      >
        <LightBulbIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          className={cn(
            'absolute z-50 right-0',
            align === 'left' ? 'md:left-0 md:right-auto' : 'md:right-0',
            placement === 'top'
              ? 'top-full pt-2 md:top-auto md:bottom-full md:pt-0 md:pb-2'
              : 'top-full pt-2',
          )}
        >
          <div
            id={popoverId}
            role="region"
            aria-label={`Justificativa para ${moduleTitle}`}
            className="w-64 sm:w-72 max-w-[calc(100vw-3rem)] rounded-2xl border border-brand-200 bg-cream p-3.5 text-left shadow-lg"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700">
                <LightBulbIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Por que este módulo?
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsPinned(false);
                  setIsHovered(false);
                  triggerRef.current?.focus();
                }}
                aria-label={`Fechar justificativa do módulo ${moduleTitle}`}
                className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold text-brand-700 hover:bg-peach focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500"
              >
                ×
              </button>
            </div>
            <p className="text-xs text-brand-text leading-relaxed">{text}</p>
          </div>
        </div>
      )}
    </div>
  );
}
