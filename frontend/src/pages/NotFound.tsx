import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center px-5 pt-24 pb-16 text-center">
      <p className="mb-3 text-sm font-semibold" style={{ color: 'var(--accent-primary)' }}>404</p>
      <h1 className="section-heading mb-3">This page doesn&apos;t exist</h1>
      <p className="mb-8 max-w-md text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        The link may be old or mistyped. My projects are a good place to pick things up again.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/projects" className="btn-gradient inline-flex min-h-11 items-center gap-2 rounded-xl px-6 text-sm">View projects <FiArrowRight size={16} /></Link>
        <Link to="/" className="btn-outline">Go home</Link>
      </div>
    </main>
  );
}
