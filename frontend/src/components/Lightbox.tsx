import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { FiExternalLink, FiX } from 'react-icons/fi';

interface LightboxProps {
  title: string;
  href: string;
  onClose: () => void;
  footer?: string;
  children: ReactNode;
}

/** Native modal dialog: focus trap, Escape and focus restoration come from the browser. */
export default function Lightbox({ title, href, onClose, footer, children }: LightboxProps) {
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
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="lightbox-panel">
        <div className="flex items-center justify-between gap-3 border-b border-stone-200 py-2 pl-5 pr-2">
          <h2 className="min-w-0 truncate text-sm font-semibold text-stone-900 sm:text-base">{title}</h2>
          <div className="flex shrink-0 items-center">
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Open in a new tab" className="icon-button"><FiExternalLink size={19} /></a>
            <button type="button" onClick={onClose} aria-label="Close" className="icon-button"><FiX size={22} /></button>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-stone-100 p-3 sm:p-5">{children}</div>
        {footer && <p className="border-t border-stone-200 px-4 py-3 text-center text-xs text-stone-600">{footer}</p>}
      </div>
    </dialog>
  );
}
