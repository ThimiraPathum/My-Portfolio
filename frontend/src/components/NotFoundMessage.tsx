import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';

export default function NotFoundMessage({ title, to, link }: { title: string; to: string; link: string }) {
  return (
    <div className="section wrap min-h-[70vh]">
      <h1 className="section-title mb-3">{title}</h1>
      <p className="mb-6 text-soft">The link may be old or mistyped.</p>
      <Link to={to} className="text-link inline-flex min-h-11 items-center gap-2"><FiArrowLeft size={16} aria-hidden="true" /> {link}</Link>
    </div>
  );
}
