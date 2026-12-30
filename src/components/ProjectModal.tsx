import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ProjectItem } from '../utils/portfolioLogic';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectModalProps {
  project: ProjectItem | null;
  positionLabel: string;
  canStep: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ProjectModal({
  project,
  positionLabel,
  canStep,
  onClose,
  onPrev,
  onNext,
}: ProjectModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && canStep) onPrev();
      if (e.key === 'ArrowRight' && canStep) onNext();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, canStep, onClose, onPrev, onNext]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--scrim)] p-4 backdrop-blur-sm sm:p-6"
    >
      <div className="animate-modal-in relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]">
        {/* Modal top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-[var(--ink-subtle)]">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{project.year}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{positionLabel}</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          <div className="border-b border-[var(--border)] bg-[var(--surface-elevated)] lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="aspect-[4/3] h-full w-full">
              <ProjectArtwork project={project} />
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 lg:col-span-5 lg:p-8">
            <div>
              <h2
                id="modal-project-title"
                className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]"
              >
                {project.title}
              </h2>
              <p className="mt-1.5 text-sm text-[var(--ink-subtle)]">
                {project.client} · {project.role}
              </p>

              <p className="mt-5 text-sm leading-relaxed text-[var(--ink-muted)]">
                {project.overview}
              </p>

              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <h3 className="text-xs font-semibold text-[var(--ink)]">Outcome</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {project.outcome}
                </p>
              </div>

              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <h3 className="text-xs font-semibold text-[var(--ink)]">Deliverables</h3>
                <p className="mt-2 text-sm text-[var(--ink-muted)]">
                  {project.deliverables.join(' · ')}
                </p>
              </div>

              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <h3 className="text-xs font-semibold text-[var(--ink)]">Tools &amp; Methods</h3>
                <p className="mt-2 text-sm text-[var(--ink-muted)]">
                  {project.tools.join(' · ')}
                </p>
              </div>
            </div>

            {canStep && (
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                <button
                  type="button"
                  onClick={onPrev}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[var(--border)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[var(--border)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
