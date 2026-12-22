import { useLocation } from 'react-router-dom';

interface SectionTitleProps { title: string }

/** Sections double as standalone pages: h2 inside the homepage, h1 on their own route. */
export default function SectionTitle({ title }: SectionTitleProps) {
  const Heading = useLocation().pathname === '/' ? 'h2' : 'h1';
  return (
    <>
      <Heading className="section-heading mb-3">{title}</Heading>
      <div aria-hidden="true" className="section-rule" />
    </>
  );
}
