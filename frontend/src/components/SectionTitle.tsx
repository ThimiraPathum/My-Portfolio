import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

interface SectionTitleProps { title: string; children?: ReactNode }

/** Sections double as standalone pages: h2 inside the homepage, h1 on their own route. */
export default function SectionTitle({ title, children }: SectionTitleProps) {
  const Heading = useLocation().pathname === '/' ? 'h2' : 'h1';
  return (
    <div>
      <Heading className="section-title">{title}</Heading>
      {children && <div className="mt-3 max-w-md text-soft">{children}</div>}
    </div>
  );
}
