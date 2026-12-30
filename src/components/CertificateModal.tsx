import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import type { CertificationItem } from '../data/portfolio';

interface CertificateModalProps {
  certificate: CertificationItem | null;
  onClose: () => void;
}

export function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (certificate) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    }
  }, [certificate]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="certificate-modal"
      aria-labelledby="cert-modal-title"
      aria-describedby="cert-modal-meta"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      className="rounded-2xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant p-gutter-lg md:p-gutter-xl max-w-4xl w-[calc(100%-2rem)] shadow-2xl max-h-[92vh] overflow-y-auto"
    >
      {certificate && (
        <>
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
              type="button"
              onClick={onClose}
              aria-label="Close certificate preview"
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

          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/70 p-gutter-sm md:p-gutter-md flex items-center justify-center mb-gutter-lg">
            <img
              src={certificate.previewImage}
              alt={`${certificate.title} certificate from ${certificate.issuer}`}
              className="w-full max-h-[60vh] object-contain rounded-lg bg-white shadow-sm"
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
        </>
      )}
    </dialog>
  );
}
