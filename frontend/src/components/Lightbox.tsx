import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { FiChevronLeft, FiChevronRight, FiExternalLink, FiX } from 'react-icons/fi';

interface LightboxProps {
  title: string;
  href: string;
  onClose: () => void;
  /** Moves through a gallery: -1 for the previous picture, 1 for the next. */
  onStep?: (step: -1 | 1) => void;
  children: ReactNode;
}

/** Native modal dialog: focus trap, Escape and focus restoration come from the browser. */
export default function Lightbox({ title, href, onClose, onStep, children }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    dialog?.showModal();
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previousOverflow;
      dialog?.close();
    };
  }, []);

  return (
    <dialog ref={ref} aria-label={title} data-lenis-prevent className="lightbox"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') onStep?.(-1);
        if (event.key === 'ArrowRight') onStep?.(1);
      }}>
      <div className="lightbox-panel">
        <div className="flex items-center justify-between gap-3 border-b border-line py-1.5 pl-5 pr-2">
          <h2 className="min-w-0 truncate text-sm font-semibold sm:text-base" aria-live="polite">{title}</h2>
          <div className="flex shrink-0 items-center">
            {onStep && <>
              <button type="button" onClick={() => onStep(-1)} aria-label="Previous picture" className="icon-button"><FiChevronLeft size={22} /></button>
              <button type="button" onClick={() => onStep(1)} aria-label="Next picture" className="icon-button"><FiChevronRight size={22} /></button>
            </>}
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Open in a new tab" className="icon-button"><FiExternalLink size={18} /></a>
            <button type="button" onClick={onClose} aria-label="Close" className="icon-button"><FiX size={22} /></button>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-sand p-3 sm:p-5">{children}</div>
      </div>
    </dialog>
  );
}
