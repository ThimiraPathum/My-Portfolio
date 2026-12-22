interface LoadErrorProps {
  subject: string;
  onRetry: () => void;
}

export default function LoadError({ subject, onRetry }: LoadErrorProps) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-4 border-y border-line-strong py-5">
      <div>
        <p className="font-semibold">Unable to load {subject}</p>
        <p className="mt-1 text-sm text-soft">Please try again in a moment.</p>
      </div>
      <button type="button" onClick={onRetry} className="btn-outline">Retry</button>
    </div>
  );
}
