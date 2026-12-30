import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { LEXGRAPH_PROJECT } from '../data/portfolio';

interface CaseStudyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CaseStudyModal({ isOpen, onClose }: CaseStudyModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    }
  }, [isOpen]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="case-study-modal"
      aria-labelledby="modal-title"
      aria-describedby="modal-subtitle modal-body"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      className="rounded-2xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant p-gutter-xl max-w-3xl w-[calc(100%-2rem)] shadow-2xl max-h-[90vh] overflow-y-auto"
    >
      {isOpen && (
        <>
          <header className="flex items-start justify-between gap-gutter-md mb-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span
                id="modal-tag"
                className="font-mono text-mono-sm text-light-secondary"
              >
                {LEXGRAPH_PROJECT.categoryLabel}
              </span>
              <h2
                id="modal-title"
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface"
              >
                {LEXGRAPH_PROJECT.fullTitle}
              </h2>
              <p
                id="modal-subtitle"
                className="font-body text-body-md text-light-on-surface-variant"
              >
                {LEXGRAPH_PROJECT.evaluationSummary}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container shrink-0 cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                close
              </span>
            </button>
          </header>

          <div id="modal-body" className="flex flex-col gap-gutter-lg mb-gutter-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md bg-light-surface-container-low rounded-xl p-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  PROBLEM
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  {LEXGRAPH_PROJECT.problem}
                </p>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  SOLUTION
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  {LEXGRAPH_PROJECT.solution}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-secondary">
                PIPELINE ARCHITECTURE
              </span>
              <div className="flex flex-col gap-gutter-sm">
                {LEXGRAPH_PROJECT.architectureStages.map((stage) => (
                  <div
                    key={stage.step}
                    className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-gutter-md flex flex-col sm:flex-row sm:items-start gap-gutter-sm sm:gap-gutter-md"
                  >
                    <span className="font-mono text-mono-sm text-light-primary shrink-0">
                      {stage.step}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {stage.title}
                      </h3>
                      <span className="font-mono text-mono-sm text-light-secondary">
                        {stage.tech}
                      </span>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {stage.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              {LEXGRAPH_PROJECT.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl bg-light-surface-container p-gutter-md flex flex-col gap-0.5"
                >
                  <span className="font-display text-headline-md text-light-primary tabular-nums">
                    {metric.value}
                  </span>
                  <span className="font-label text-label-md text-light-on-surface">
                    {metric.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-gutter-xs">
              {LEXGRAPH_PROJECT.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-light-surface-container text-light-on-surface px-gutter-md py-gutter-xs font-label text-label-md"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-md border-t border-light-outline-variant/60">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <a
                href={LEXGRAPH_PROJECT.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-light-primary-container"
              >
                <span>Open Live Demo</span>
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  open_in_new
                </span>
              </a>
              <a
                href={LEXGRAPH_PROJECT.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container"
              >
                <span>View GitHub</span>
              </a>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container cursor-pointer"
            >
              <span>Close Preview</span>
            </button>
          </footer>
        </>
      )}
    </dialog>
  );
}
