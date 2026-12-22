import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FiArrowUpRight, FiFileText } from 'react-icons/fi';
import { getExperiences, getSafeUrl } from '../api';
import type { Experience as Qualification } from '../api/types';
import Lightbox from '../components/Lightbox';
import LoadError from '../components/LoadError';
import MarkdownRenderer from '../components/MarkdownRenderer';
import Reveal from '../components/Reveal';
import SectionTitle from '../components/SectionTitle';
import { useRemote } from '../hooks/useRemote';
import { techName } from '../lib/categories';
import { period } from '../lib/dates';
import { summarise } from '../lib/text';

/** Links copied out of LinkedIn go through its warning page; open the real address instead. */
function directLink(url: string): string {
  try {
    const link = new URL(url);
    return (link.hostname.endsWith('linkedin.com') && link.pathname.startsWith('/safety/go') && link.searchParams.get('url')) || url;
  } catch { return url; }
}

const isPdf = (url: string) => /\.pdf$/i.test(url);

function Entry({ item, onOpen }: { item: Qualification; onOpen: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const onHome = useLocation().pathname === '/';
  const Heading = onHome ? 'h3' : 'h2';
  const description = item.description ?? '';
  const summary = summarise(description, 170);
  const tech = (item.tech_stack ?? []).map(techName);
  const hasMore = description.length > summary.length + 20 || tech.length > 0;

  return (
    <li>
      <p className="mb-1.5 text-sm font-semibold tabular-nums text-soft md:mb-0 md:pt-[3px]">{period(item.start_date, item.end_date, item.current)}</p>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_1fr] gap-x-5 sm:gap-x-8">
        <div>
          <Heading className="text-lg font-semibold leading-snug tracking-tight">{item.role}</Heading>
          <p className="mt-0.5 text-gold-text">{[item.company, item.location].filter(Boolean).join(', ')}</p>
        </div>
        <div className="col-span-2 row-start-2 mt-3 sm:col-span-1">
          {expanded ? (
            <div>
              <MarkdownRenderer content={description} topHeading={onHome ? 4 : 3} className="case-study text-[0.9688rem] text-soft" />
              {tech.length > 0 && <p className="mt-4 text-[0.9375rem] text-soft"><span className="font-semibold text-ink">Topics: </span>{tech.join(', ')}</p>}
            </div>
          ) : summary && <p className="text-soft">{summary}</p>}
          <div className="mt-1 flex flex-wrap gap-x-6 text-[0.9375rem]">
            {hasMore && <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="text-link min-h-11">{expanded ? 'Show less' : 'Read more'}</button>}
            {item.credential_link && <a href={directLink(item.credential_link)} target="_blank" rel="noopener noreferrer" className="quiet-link inline-flex min-h-11 items-center gap-1 font-semibold">Verify credential <FiArrowUpRight size={15} aria-hidden="true" /></a>}
          </div>
        </div>
        {item.certificate_url && (
          <button type="button" onClick={onOpen} aria-label={`Enlarge certificate: ${item.role}`} className="col-start-2 row-start-1 flex h-20 w-16 cursor-zoom-in items-center justify-center self-start rounded border border-line bg-card p-1.5 hover:border-gold sm:row-span-2 sm:h-28 sm:w-24">
            {isPdf(item.certificate_url) ? <FiFileText size={26} aria-hidden="true" /> : <img src={getSafeUrl(item.certificate_url)} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain" />}
          </button>
        )}
      </div>
    </li>
  );
}

export default function Experience() {
  const { data: items = [], error, loading, retry } = useRemote('experiences', getExperiences);
  const [open, setOpen] = useState<Qualification | null>(null);
  const openUrl = open?.certificate_url ? getSafeUrl(open.certificate_url) : '';

  return (
    <section id="experience-section" aria-busy={loading} className="section">
      <div className="wrap split">
        <SectionTitle title="Education & qualifications" />
        {error ? <LoadError subject="qualifications" onRetry={retry} /> : loading ? (
          <div className="skeleton h-[30rem]" role="status" aria-label="Loading qualifications" />
        ) : items.length === 0 ? <p className="text-soft">Qualifications will appear here when published.</p> : (
          <Reveal><ol className="timeline">{items.map(item => <Entry key={item.id} item={item} onOpen={() => setOpen(item)} />)}</ol></Reveal>
        )}
      </div>

      {open && (
        <Lightbox title={open.role} href={openUrl} onClose={() => setOpen(null)}>
          {isPdf(openUrl)
            ? <iframe src={`${openUrl}#toolbar=0`} title={`Certificate: ${open.role}`} className="h-[75vh] w-full bg-white" />
            : <img src={openUrl} alt={`Certificate: ${open.role}`} className="max-h-[78vh] max-w-full object-contain" />}
        </Lightbox>
      )}
    </section>
  );
}
