import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { MouseEvent } from 'react';
import type { CertificationItem } from '../data/portfolio';

interface CertificateModalProps {
  certificate: CertificationItem | null;
  onClose: () => void;
}

export function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!certificate) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [certificate, onClose]);

  if (!certificate || typeof document === 'undefined') {
    return null;
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return createPortal(
    <div
      id="certificate-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      aria-describedby="cert-modal-meta"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-light-inverse-surface/50 backdrop-blur-sm"
    >
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-2xl">
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-lg">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <span className="font-mono text-mono-sm text-light-secondary">
              {certificate.category.toUpperCase()} · {certificate.date.toUpperCase()}
            </span>
            <h2
              id="cert-modal-title"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance"
            >
              {certificate.title}
            </h2>
            <p
              id="cert-modal-meta"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              {certificate.issuer}
              {certificate.note ? ` — ${certificate.note}` : ''}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </header>

        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/70 p-gutter-sm md:p-gutter-md flex items-center justify-center mb-gutter-lg">
          <img
            src={certificate.previewImage}
            alt={`${certificate.title} certificate from ${certificate.issuer}`}
            className="w-full max-h-[54vh] object-contain rounded-lg bg-white shadow-sm"
          />
        </div>

        {certificate.credentialId && (
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 px-gutter-md py-gutter-sm mb-gutter-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">
              CREDENTIAL ID
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface break-all sm:text-right">
              {certificate.credentialId}
            </span>
          </div>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-md border-t border-light-outline-variant/60">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <a
              href={certificate.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-light-primary-container"
            >
              <span>
                {certificate.fileType === 'pdf'
                  ? 'Open Original PDF'
                  : 'Open Full Image'}
              </span>
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                open_in_new
              </span>
            </a>

            {certificate.verifyUrl && (
              <a
                href={certificate.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container"
              >
                <span>Verify Credential</span>
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  verified
                </span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container cursor-pointer"
          >
            <span>Close Preview</span>
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
