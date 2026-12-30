import { useState } from 'react';
import type { MouseEvent } from 'react';
import { LEXGRAPH_PROJECT } from '../data/portfolio';
import { KnowledgeGraph3D } from './KnowledgeGraph3D';

interface LexGraphShowcaseProps {
  onOpenModal: () => void;
  onMouseMove: (event: MouseEvent<HTMLElement>) => void;
  onMouseLeave: (event: MouseEvent<HTMLElement>) => void;
}

export function LexGraphShowcase({
  onOpenModal,
  onMouseMove,
  onMouseLeave,
}: LexGraphShowcaseProps) {
  const [viewMode, setViewMode] = useState<'3d' | 'architecture'>('3d');

  return (
    <article
      data-tilt-origin="left"
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="scroll-3d-card rounded-2xl bg-light-surface-container-lowest/92 backdrop-blur-md border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-xl flex flex-col gap-gutter-xl"
    >
      {/* Top Meta + Title + Links */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm max-w-2xl">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-light-secondary">
              {LEXGRAPH_PROJECT.categoryLabel}
            </span>
          </div>

          <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            {LEXGRAPH_PROJECT.fullTitle}
          </h3>

          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {LEXGRAPH_PROJECT.tagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <a
            href={LEXGRAPH_PROJECT.liveDemoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-transform duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span>Live Demo</span>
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
            className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg transition-transform duration-state-change ease-state-change hover:bg-light-surface-container active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              code
            </span>
            <span>GitHub Repo</span>
          </a>
        </div>
      </div>

      {/* View Mode Switcher + 3D Knowledge Graph / Architecture View */}
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            {viewMode === '3d'
              ? 'INTERACTIVE 3D PIPELINE GRAPH · CONCEPTUAL ARCHITECTURE'
              : 'END-TO-END HYBRID GRAPHRAG PIPELINE'}
          </span>

          <div
            className="inline-flex items-center gap-gutter-xs"
            role="group"
            aria-label="LexGraph AI view mode"
          >
            <button
              type="button"
              aria-pressed={viewMode === '3d'}
              onClick={() => setViewMode('3d')}
              className={
                viewMode === '3d'
                  ? 'rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer transition-transform active:scale-95'
                  : 'rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer hover:opacity-90'
              }
            >
              3D Graph View
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'architecture'}
              onClick={() => setViewMode('architecture')}
              className={
                viewMode === 'architecture'
                  ? 'rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer transition-transform active:scale-95'
                  : 'rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer hover:opacity-90'
              }
            >
              Architecture Stages
            </button>
          </div>
        </div>

        {viewMode === '3d' ? (
          <KnowledgeGraph3D />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-gutter-sm">
            {LEXGRAPH_PROJECT.architectureStages.map((stage) => (
              <div
                key={stage.step}
                className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/70 p-gutter-md flex flex-col gap-gutter-xs"
              >
                <span className="font-mono text-mono-sm text-light-secondary">
                  STAGE {stage.step}
                </span>
                <h4 className="font-title text-title-md text-light-on-surface">
                  {stage.title}
                </h4>
                <span className="font-mono text-mono-sm text-light-primary">
                  {stage.tech}
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Exact Evaluation Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        {LEXGRAPH_PROJECT.metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/70 p-gutter-md flex flex-col gap-gutter-xs"
          >
            <span className="font-display text-headline-lg-mobile md:text-headline-lg text-light-primary tabular-nums">
              {metric.value}
            </span>
            <span className="font-title text-title-md text-light-on-surface">
              {metric.label}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              {metric.context}
            </span>
          </div>
        ))}
      </div>

      {/* Problem & Solution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg pt-gutter-sm border-t border-light-outline-variant/60">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary">
            PROBLEM
          </span>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {LEXGRAPH_PROJECT.problem}
          </p>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary">
            SOLUTION
          </span>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {LEXGRAPH_PROJECT.solution}
          </p>
        </div>
      </div>

      {/* Important Features */}
      <div className="flex flex-col gap-gutter-sm">
        <span className="font-mono text-mono-sm text-light-secondary">
          IMPORTANT FEATURES
        </span>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
          {LEXGRAPH_PROJECT.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-gutter-sm font-body text-body-md text-light-on-surface-variant"
            >
              <span
                className="material-symbols-outlined text-title-md text-light-secondary shrink-0 mt-0.5"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Technologies & Footer CTA */}
      <footer className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant/60">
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

        <button
          type="button"
          onClick={onOpenModal}
          className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-lg py-gutter-sm font-label text-label-lg transition-transform duration-state-change ease-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary shrink-0 cursor-pointer"
        >
          <span>Full Technical Breakdown</span>
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            arrow_forward
          </span>
        </button>
      </footer>
    </article>
  );
}
