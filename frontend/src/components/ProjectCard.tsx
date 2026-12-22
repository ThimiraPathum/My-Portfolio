import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { getSafeUrl } from '../api';
import type { Project } from '../api/types';
import { techName } from '../lib/categories';
import { splitTitle, summarise } from '../lib/text';

interface ProjectCardProps {
  project: Project;
  /** lead: the picture spans the page. row: picture beside text. tile: picture above text. */
  layout: 'lead' | 'row' | 'tile';
  eager?: boolean;
}

const VISIBLE_TECH = 4;

function TechLine({ tech }: { tech: string[] }) {
  if (!tech.length) return null;
  const extra = tech.length - VISIBLE_TECH;
  return (
    <p className="text-sm text-soft">
      <span className="sr-only">Built with </span>
      {tech.slice(0, VISIBLE_TECH).map(techName).join(', ')}{extra > 0 && ` and ${extra} more`}
    </p>
  );
}

export default function ProjectCard({ project, layout, eager = false }: ProjectCardProps) {
  const { name, tagline } = splitTitle(project.title);
  const cover = project.image_url || project.gallery?.[0];
  const url = `/project/${project.id}`;
  // Rows sit directly under the page title; the other two sit under a section title.
  const Heading = layout === 'row' ? 'h2' : 'h3';

  const picture = cover && (
    <Link to={url} tabIndex={-1} aria-hidden="true" className="shot">
      <img src={getSafeUrl(cover)} alt="" width={1917} height={910} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </Link>
  );
  const title = (
    <div>
      <Heading className={`project-title font-semibold leading-tight tracking-tight ${layout === 'lead' ? 'text-2xl sm:text-[1.75rem]' : 'text-xl sm:text-2xl'}`}>
        <Link to={url}>{name}</Link>
      </Heading>
      {tagline && <p className="mt-1 font-medium text-gold-text">{tagline}</p>}
      {project.coming_soon && <p className="mt-1 text-sm font-semibold text-gold-text">In progress</p>}
      {layout === 'lead' && <div className="mt-2"><TechLine tech={project.tech_stack ?? []} /></div>}
    </div>
  );
  const text = (
    <div className="space-y-3">
      <p className="text-soft">{summarise(project.description, layout === 'lead' ? 260 : 190)}</p>
      {layout !== 'lead' && <TechLine tech={project.tech_stack ?? []} />}
      <div className="flex flex-wrap items-center gap-x-6 pt-1 text-[0.9375rem]">
        <Link to={url} aria-label={`Read about ${name}`} className="text-link inline-flex min-h-11 items-center gap-2">Read the case study <FiArrowRight className="arrow" size={16} aria-hidden="true" /></Link>
        {project.live_url && <a href={project.live_url} target="_blank" rel="noreferrer" className="quiet-link inline-flex min-h-11 items-center gap-1 font-semibold">Live site <FiArrowUpRight size={15} aria-hidden="true" /></a>}
        {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer" className="quiet-link inline-flex min-h-11 items-center gap-1 font-semibold">Source code <FiArrowUpRight size={15} aria-hidden="true" /></a>}
      </div>
    </div>
  );

  if (layout === 'lead') return (
    <article className="project">
      {picture}
      <div className="mt-6 grid gap-3 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-10">{title}{text}</div>
    </article>
  );
  if (layout === 'row') return (
    <article className="project grid items-center gap-5 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10">
      {picture}
      <div className={`space-y-3 ${cover ? '' : 'md:col-span-2'}`}>{title}{text}</div>
    </article>
  );
  return (
    <article className="project">
      {picture}
      <div className="mt-5 space-y-3">{title}{text}</div>
    </article>
  );
}
