import { useCallback, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { getProject, getProjects, getSafeUrl } from '../api';
import type { Project } from '../api/types';
import Lightbox from '../components/Lightbox';
import LoadError from '../components/LoadError';
import MarkdownRenderer from '../components/MarkdownRenderer';
import NotFoundMessage from '../components/NotFoundMessage';
import Reveal from '../components/Reveal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useRemote } from '../hooks/useRemote';
import { categoryLabel, techName } from '../lib/categories';
import { caseStudy, splitTitle } from '../lib/text';

export default function ProjectDetail() {
  const { id = '' } = useParams();
  // Remount per project so one project's state never shows under another's URL.
  return <ProjectPage key={id} id={id} />;
}

function ProjectPage({ id }: { id: string }) {
  const { data: project, error, retry } = useRemote(`project-${id}`, useCallback(() => getProject(id), [id]));
  const missing = isAxiosError(error) && error.response?.status === 404;
  useDocumentTitle(project?.title ?? (missing ? 'Project not found' : error ? 'Projects' : undefined));

  if (missing) return <NotFoundMessage title="Project not found" to="/projects" link="All projects" />;
  if (error) return <div className="section wrap min-h-[70vh]"><LoadError subject="this project" onRetry={retry} /></div>;
  if (!project) return (
    <div className="section wrap min-h-screen" role="status" aria-busy="true" aria-label="Loading project">
      <div className="skeleton mb-5 h-12 max-w-md" /><div className="skeleton mb-12 h-6 max-w-xl" /><div className="skeleton aspect-[21/10]" />
    </div>
  );
  return <CaseStudy project={project} />;
}

function CaseStudy({ project }: { project: Project }) {
  const { data: projects = [] } = useRemote('projects', getProjects);
  const [openImage, setOpenImage] = useState<number | null>(null);
  const { name, tagline } = splitTitle(project.title);
  const { lead, body } = caseStudy(project.description);
  const gallery = Array.isArray(project.gallery) ? project.gallery : [];
  const position = projects.findIndex(item => item.id === project.id);
  const next = projects.length > 1 && position >= 0 ? projects[(position + 1) % projects.length] : null;

  return (
    <article className="section">
      <div className="wrap">
        <Link to="/projects" className="quiet-link mb-6 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold"><FiArrowLeft size={16} aria-hidden="true" /> All projects</Link>

        <header className="mb-10 lg:mb-12">
          <h1 className="text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-6xl">{name}</h1>
          {tagline && <p className="mt-3 text-xl font-medium text-gold-text lg:text-2xl">{tagline}</p>}
          {lead && <p className="reading mt-6 max-w-[44rem]">{lead}</p>}
          {(project.live_url || project.github_url) && (
            <div className="mt-7 flex flex-wrap gap-3">
              {project.live_url && <a href={project.live_url} target="_blank" rel="noreferrer" className="btn-primary">Visit the live site <FiArrowUpRight size={17} aria-hidden="true" /></a>}
              {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer" className="btn-outline">Source code <FiArrowUpRight size={17} aria-hidden="true" /></a>}
            </div>
          )}
        </header>

        {project.video_url ? (
          // The recordings are tens of megabytes, so nothing downloads until the visitor presses play.
          <video src={getSafeUrl(project.video_url)} poster={project.image_url ? getSafeUrl(project.image_url) : undefined} controls playsInline preload="none"
            aria-label={`${name} demo video`} className="aspect-[21/10] w-full rounded-md border border-line bg-charcoal-deep object-contain" />
        ) : project.image_url && (
          <img src={getSafeUrl(project.image_url)} alt={`${name} main screen`} width={1917} height={910} fetchPriority="high" className="h-auto w-full rounded-md border border-line bg-sand" />
        )}

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,8fr)] lg:gap-16">
          <dl className="h-fit space-y-5 text-[0.9375rem] lg:sticky lg:top-24">
            <div><dt className="text-sm text-soft">Type</dt><dd className="font-semibold">{categoryLabel(project.category)}</dd></div>
            {project.coming_soon && <div><dt className="text-sm text-soft">Status</dt><dd className="font-semibold">In progress</dd></div>}
            {project.tech_stack?.length > 0 && (
              <div><dt className="text-sm text-soft">Built with</dt><dd className="mt-0.5 leading-relaxed">{project.tech_stack.map(techName).join(', ')}</dd></div>
            )}
          </dl>
          {body && <MarkdownRenderer content={body} className="case-study max-w-[44rem] text-[1.0625rem] leading-[1.75]" />}
        </div>

        {gallery.length > 0 && (
          <section className="mt-16 lg:mt-20" aria-labelledby="screens">
            <h2 id="screens" className="mb-6 text-2xl font-semibold tracking-tight">Screens</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {gallery.map((image, index) => (
                <button key={image} type="button" onClick={() => setOpenImage(index)} aria-label={`Enlarge screenshot ${index + 1} of ${name}`} className="shot cursor-zoom-in hover:border-gold">
                  <img src={getSafeUrl(image)} alt="" width={1917} height={910} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          </section>
        )}

        {next && (
          <Reveal className="mt-16 border-t border-line-strong pt-8 lg:mt-24">
            <Link to={`/project/${next.id}`} className="flex items-center justify-between gap-6">
              <span><span className="block text-sm text-soft">Next project</span><span className="mt-1 block text-2xl font-semibold tracking-tight">{splitTitle(next.title).name}</span></span>
              <FiArrowRight className="arrow text-gold-text" size={26} aria-hidden="true" />
            </Link>
          </Reveal>
        )}
      </div>

      {openImage !== null && gallery[openImage] && (
        <Lightbox title={`${name}, screenshot ${openImage + 1} of ${gallery.length}`} href={getSafeUrl(gallery[openImage])} onClose={() => setOpenImage(null)}
          onStep={gallery.length > 1 ? step => setOpenImage((openImage + step + gallery.length) % gallery.length) : undefined}>
          <img src={getSafeUrl(gallery[openImage])} alt={`${name} screenshot ${openImage + 1}`} width={1917} height={910} className="h-auto max-h-[80vh] w-full object-contain" />
        </Lightbox>
      )}
    </article>
  );
}
