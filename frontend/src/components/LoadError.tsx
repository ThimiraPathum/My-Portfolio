interface LoadErrorProps {
  subject: string;
  onRetry: () => void;
}

export default function LoadError({ subject, onRetry }: LoadErrorProps) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div>
        <p className="text-sm font-semibold text-slate-900">Unable to load {subject}</p>
        <p className="mt-1 text-sm text-slate-600">Please try again in a moment.</p>
      </div>
      <button type="button" onClick={onRetry} className="rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]">
        Retry
      </button>
    </div>
  );
}
