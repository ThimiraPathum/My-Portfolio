import type { Project } from '../api/types';
import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { useParams, NavLink } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { FiArrowLeft, FiGithub, FiExternalLink, FiClock } from 'react-icons/fi';
import { getProject, getSafeUrl } from '../api';
import LoadError from '../components/LoadError';
import Lightbox from '../components/Lightbox';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import MarkdownRenderer from "../components/MarkdownRenderer";

export default function ProjectDetail() {
  const { id = '' } = useParams();
  // Remount per project so one project's state never shows under another's URL.
  return <ProjectView key={id} id={id} />;
}

function ProjectView({ id }: { id: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [openImage, setOpenImage] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();
  useDocumentTitle(project?.title ?? (loading ? undefined : failed ? 'Projects' : 'Project not found'));

  useEffect(() => {
    let active = true;
    getProject(id)
      .then(({ data }) => { if (active) setProject(data); })
      // Only a 404 means "not found"; anything else can be retried.
      .catch(error => { if (active) setFailed(!(isAxiosError(error) && error.response?.status === 404)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, attempt]);

  if (failed) {
    return (
      <main className="mx-auto min-h-screen max-w-4xl px-5 pt-32 sm:px-6">
        <LoadError subject="this project" onRetry={() => { setFailed(false); setLoading(true); setAttempt(value => value + 1); }} />
      </main>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-20">
        <h1 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Project not found</h1>
        <NavLink to="/projects" style={{ color: 'var(--accent-primary)' }}>← Back to Projects</NavLink>
      </div>
    );
  }

  return (
    <main className="pt-24 pb-20 px-5 sm:px-6 min-h-screen grid-bg">
      <div className="max-w-4xl mx-auto">
        <NavLink to="/projects" className="inline-flex items-center gap-2 text-sm mono mb-8 transition-colors"
          style={{ color: 'var(--accent-primary)' }}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-tertiary)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--accent-primary)'; }}
        >
          <FiArrowLeft /> Back to Projects
        </NavLink>

        <motion.article initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <header className="mb-10 text-center">
            {project.coming_soon && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs mono mb-4"
                style={{ background: 'rgba(255, 165, 0, 0.1)', color: 'var(--accent-amber)', border: '1px solid rgba(255, 165, 0, 0.2)' }}>
                <FiClock size={12} /> In Progress
              </div>
            )}
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              {project.title}
            </h1>
            
            <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
              {project.tech_stack?.map((tech: string) => (
                <span key={tech} className="px-3 py-1 rounded-full text-sm"
                  style={{ background: 'rgba(232, 116, 29, 0.08)', color: 'var(--accent-primary)', border: '1px solid rgba(232, 116, 29, 0.2)' }}>
                  {tech}
                </span>
              ))}
            </div>

            {(project.github_url || project.live_url) && <div className="flex justify-center gap-4 mb-10">
              {project.github_url && (
                <a href={project.github_url} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition"
                  style={{ background: 'rgba(232, 116, 29, 0.05)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
                  <FiGithub /> Source Code
                </a>
              )}
              {project.live_url && (
                <a href={project.live_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg btn-gradient transition">
                  <FiExternalLink /> Live Demo
                </a>
              )}
            </div>}
          </header>

          {/* Media Section */}
          <div className="space-y-8 mb-12">
            {project.image_url && (
              <div className="w-full overflow-hidden" style={{ borderRadius: '16px', border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)' }}>
                <img src={getSafeUrl(project.image_url)} alt={project.title} className="w-full h-auto max-h-[600px] object-contain" style={{ background: 'var(--bg-secondary)' }} />
              </div>
            )}
            
            {project.video_url && (
              <div className="w-full overflow-hidden" style={{ borderRadius: '16px', border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)' }}>
                <video 
                  src={getSafeUrl(project.video_url)} 
                  controls 
                  autoPlay={!reduceMotion}
                  loop 
                  muted 
                  playsInline
                  preload="metadata"
                  aria-label={`${project.title} demo video`}
                  className="w-full aspect-video max-h-[600px] bg-stone-900 object-contain"
                />
              </div>
            )}
            
            {project.gallery && Array.isArray(project.gallery) && project.gallery.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.gallery.map((img: string, i: number) => (
                  <button key={img} type="button" onClick={() => setOpenImage(i)} aria-label={`Enlarge screenshot ${i + 1} of ${project.title}`}
                    className="overflow-hidden group cursor-zoom-in" style={{ borderRadius: '12px', border: '1px solid var(--border)' }}>
                    <img src={getSafeUrl(img)} alt="" loading="lazy" className="w-full aspect-video object-cover object-top group-hover:scale-[1.03] transition-transform duration-500" />
                  </button>
                ))}
              </div>
            )}
            
          </div>

          <div className="glass p-5 sm:p-8" style={{ lineHeight: '1.7' }}>
            <h2 className="text-xl font-bold mb-4 mt-0 pb-2" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-display)' }}>About the Project</h2>
            <MarkdownRenderer content={project.description} className="keep-line-breaks" />
          </div>
        </motion.article>
      </div>
      {openImage !== null && project.gallery?.[openImage] && (
        <Lightbox title={`${project.title}: screenshot ${openImage + 1} of ${project.gallery.length}`} href={getSafeUrl(project.gallery[openImage])} onClose={() => setOpenImage(null)}>
          <img src={getSafeUrl(project.gallery[openImage])} alt={`${project.title} screenshot ${openImage + 1}`} className="max-h-[78vh] max-w-full rounded-lg object-contain" />
        </Lightbox>
      )}
    </main>
  );
}
