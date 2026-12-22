import { useState } from 'react';
import { getProjects } from '../api';
import LoadError from '../components/LoadError';
import ProjectCard from '../components/ProjectCard';
import Reveal from '../components/Reveal';
import SectionTitle from '../components/SectionTitle';
import { useRemote } from '../hooks/useRemote';
import { categoryLabel } from '../lib/categories';

export default function Projects() {
  const { data: projects = [], error, loading, retry } = useRemote('projects', getProjects);
  const [filter, setFilter] = useState('All');
  const categories = ['All', ...new Set(projects.map(project => project.category))];
  const shown = filter === 'All' ? projects : projects.filter(project => project.category === filter);

  return (
    <section aria-busy={loading} className="section">
      <div className="wrap">
        <SectionTitle title="Projects" />
        {categories.length > 2 && (
          <div className="mt-6 flex flex-wrap gap-x-7 border-b border-line" role="group" aria-label="Filter projects by category">
            {categories.map(category => (
              <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)} className="filter -mb-px">{categoryLabel(category)}</button>
            ))}
          </div>
        )}
        <div className="mt-10 lg:mt-12">
          {error ? <LoadError subject="projects" onRetry={retry} /> : loading ? (
            <div className="space-y-14" role="status" aria-label="Loading projects">
              {[0, 1, 2].map(row => <div key={row} className="grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"><div className="skeleton aspect-[21/10]" /><div className="skeleton h-56" /></div>)}
            </div>
          ) : (
            <div className="space-y-14 lg:space-y-20">
              {shown.map((project, index) => <Reveal key={project.id}><ProjectCard project={project} layout="row" eager={index === 0} /></Reveal>)}
              {shown.length === 0 && <p className="text-soft">{projects.length ? 'No projects in this category yet.' : 'Projects will appear here when published.'}</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
