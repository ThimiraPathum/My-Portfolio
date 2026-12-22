import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="section wrap min-h-[70vh]">
      <p className="mb-2 font-semibold text-gold-text">404</p>
      <h1 className="section-title mb-3">This page doesn&apos;t exist</h1>
      <p className="mb-8 max-w-md text-soft">The link may be old or mistyped. My projects are a good place to pick things up again.</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/projects" className="btn-primary">View projects</Link>
        <Link to="/" className="btn-outline">Go home</Link>
      </div>
    </div>
  );
}
