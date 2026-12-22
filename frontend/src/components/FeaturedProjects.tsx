import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { getProjects } from '../api';
import { useRemote } from '../hooks/useRemote';
import LoadError from './LoadError';
import ProjectCard from './ProjectCard';
import Reveal from './Reveal';
import SectionTitle from './SectionTitle';

const LIMIT = 3;

/** Projects marked as featured in the admin. Until any are, the first few in display order. */
export default function FeaturedProjects() {
  const { data: projects = [], error, loading, retry } = useRemote('projects', getProjects);
  const flagged = projects.filter(project => project.featured);
  const [lead, ...others] = (flagged.length ? flagged : projects).slice(0, LIMIT);

  return (
    <section id="projects-section" aria-busy={loading} className="section band">
      <div className="wrap">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 lg:mb-10">
          <SectionTitle title="Featured projects" />
          <Link to="/projects" className="text-link inline-flex min-h-11 items-center gap-2 text-[0.9375rem]">All projects <FiArrowRight className="arrow" size={16} aria-hidden="true" /></Link>
        </div>
        {error ? <LoadError subject="projects" onRetry={retry} /> : loading ? (
          <div role="status" aria-label="Loading projects"><div className="skeleton aspect-[21/10]" /><div className="mt-6 h-48" /></div>
        ) : !lead ? <p className="text-soft">Projects will appear here when published.</p> : (
          <>
            <Reveal><ProjectCard project={lead} layout="lead" /></Reveal>
            {others.length > 0 && (
              <div className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:mt-20">
                {others.map(project => <Reveal key={project.id}><ProjectCard project={project} layout="tile" /></Reveal>)}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
