import LoadError from '../components/LoadError';
import SectionTitle from '../components/SectionTitle';
import Lightbox from '../components/Lightbox';
import { stripMarkdown } from '../lib/stripMarkdown';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiMapPin, FiCalendar, FiFileText } from 'react-icons/fi';
import { getExperiences, getSafeUrl } from '../api';
import MarkdownRenderer from "../components/MarkdownRenderer";

interface Experience {
  id: number;
  company: string;
  role: string;
  description: string;
  location: string | null;
  start_date: string;
  end_date: string | null;
  current: boolean;
  tech_stack: string[];
  certificate_url: string | null;
  credential_link?: string | null;
  credential_url?: string | null;
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr || dateStr.includes('0000-00-00')) return '';
  try {
    const clean = dateStr.split('T')[0].split(' ')[0];
    const parts = clean.split('-');
    if (parts.length >= 2) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parts[2] ? parseInt(parts[2], 10) : 1;
      const d = new Date(year, month, day);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      }
    }
    const directDate = new Date(dateStr);
    if (!isNaN(directDate.getTime())) {
      return directDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    return '';
  } catch {
    return '';
  }
}

export default function Experience() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retry = () => {
    setError(false);
    setLoading(true);
    setAttempt(value => value + 1);
  };
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [selectedCert, setSelectedCert] = useState<{ url: string; title: string; isPdf: boolean } | null>(null);

  useEffect(() => {
    getExperiences()
      .then(({ data }) => setExperiences(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [attempt]);

  return (
    <section id="experience-section" aria-busy={loading} className="pt-24 pb-20 px-5 sm:px-6">
      <div className="section-container">
        {/* Section Heading */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="section-header mb-6">
          <SectionTitle lead="Education &amp;" accent="Qualifications" />
          <p className="mt-5 max-w-2xl text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Academic degrees, certifications, and technical accomplishments tracked across my engineering journey.
          </p>
        </motion.div>

        {!loading && !error && experiences.length === 0 && <p className="py-8 text-sm text-stone-600">Qualifications will appear here when published.</p>}

        {error ? <LoadError subject="qualifications" onRetry={retry} /> : loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="glass h-40 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="relative">
            {/* Minimalist Vertical Timeline Connecting Line */}
            <div className="absolute left-6 top-4 bottom-4 w-px"
              style={{ background: 'linear-gradient(180deg, var(--accent-secondary), var(--accent-primary), transparent)' }}
            />

            {/* Timeline Item Nodes */}
            <div className="space-y-5 pl-14 sm:pl-16">
              {experiences.map((exp, i) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ delay: Math.min(i, 3) * 0.08, duration: 0.4 }}
                  className="relative"
                >
                  {/* Timeline Node Point (Glowing Dot) */}
                  <div className="absolute -left-[38.5px] sm:-left-[46.5px] top-6 w-3.5 h-3.5 rounded-full transition-transform hover:scale-125"
                    style={{
                      background: 'linear-gradient(135deg, var(--accent-secondary), var(--accent-primary))',
                      border: '2.5px solid var(--bg-primary)',
                      boxShadow: '0 0 12px rgba(232, 116, 29, 0.4)',
                    }}
                  />

                  {/* Timeline Qualification Card */}
                  <motion.div 
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.3 }}
                    className="glass glass-hover p-4 sm:p-5 rounded-2xl relative border"
                    style={{ borderColor: 'rgba(232, 116, 29, 0.15)' }}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                      
                      {/* Left Column: Qualification Details & Credentials */}
                      <div className={`flex flex-col justify-between ${exp.certificate_url ? 'md:col-span-7 lg:col-span-8' : 'md:col-span-12'}`}>
                        <div>
                          {/* Degree / Certificate Title & Institution */}
                          <div className="flex flex-wrap gap-3 items-start justify-between mb-3">
                            <div>
                              <h3 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                                {exp.role}
                              </h3>
                              <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--accent-primary)' }}>
                                {exp.company}
                              </p>
                            </div>
                            {exp.current && (
                              <span className="px-2.5 py-1 rounded-full text-[11px] mono font-medium"
                                style={{ background: 'rgba(107, 165, 118, 0.1)', color: 'var(--success)', border: '1px solid rgba(107, 165, 118, 0.2)' }}>
                                ● Current
                              </span>
                            )}
                          </div>

                          {/* Year / Dates & Location */}
                          <div className="flex flex-wrap gap-4 text-xs mono mb-4" style={{ color: 'var(--text-secondary)' }}>
                            {formatDate(exp.start_date) && (
                              <span className="flex items-center gap-1.5 font-medium">
                                <FiCalendar size={13} style={{ color: 'var(--accent-primary)' }} />
                                {formatDate(exp.start_date)} {exp.current ? '— Present' : exp.end_date && formatDate(exp.end_date) ? `— ${formatDate(exp.end_date)}` : ''}
                              </span>
                            )}
                            {exp.location && (
                              <span className="flex items-center gap-1.5">
                                <FiMapPin size={13} style={{ color: 'var(--accent-secondary)' }} />
                                {exp.location}
                              </span>
                            )}
                          </div>

                          {/* Description */}
                          <div className="relative group mb-4">
                            {expandedId !== exp.id ? (
                              <p className="text-sm leading-relaxed line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                                {stripMarkdown(exp.description)}
                              </p>
                            ) : (
                              <MarkdownRenderer content={exp.description} />
                            )}
                            {exp.description.length > 150 && (
                              <button 
                                onClick={() => setExpandedId(expandedId === exp.id ? null : exp.id)}
                                aria-expanded={expandedId === exp.id}
                                className="inline-flex min-h-11 items-center text-sm font-semibold cursor-pointer"
                                style={{ color: 'var(--accent-primary)' }}
                              >
                                {expandedId === exp.id ? 'Show less' : 'Read more'}
                              </button>
                            )}
                          </div>

                          {/* Tech / Skill Tags */}
                          {exp.tech_stack && exp.tech_stack.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {exp.tech_stack
                                .filter(tech => !tech.toLowerCase().includes('studying') && !tech.toLowerCase().includes('active'))
                                .map((tech) => (
                                <span key={tech} className="tech-tag">{tech}</span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* View Credential Button under Tags */}
                        {(exp.credential_link || exp.credential_url) && (
                          <div className="mt-5 flex justify-start">
                            <a 
                              href={exp.credential_link || exp.credential_url || '#'} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors duration-300 cursor-pointer"
                              style={{ 
                                borderColor: 'var(--accent-primary, #d97706)', 
                                color: 'var(--accent-primary, #d97706)',
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(217, 119, 6, 0.08)'; }}
                              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                              <span>View Credential</span>
                            </a>
                          </div>
                        )}
                      </div>

                      {/* Right Column: Certificate Image / PDF Proof */}
                      {exp.certificate_url && (
                        <div className="md:col-span-5 lg:col-span-4 w-full flex flex-col items-center justify-center pt-4 md:pt-0">
                          <div className="w-full flex flex-col items-center gap-2">
                            {(() => {
                              const fullUrl = getSafeUrl(exp.certificate_url);
                              const isPdf = exp.certificate_url.toLowerCase().endsWith('.pdf');
                              
                              return isPdf ? (
                                <button 
                                  onClick={() => setSelectedCert({ url: fullUrl, title: exp.role || exp.company, isPdf: true })}
                                  className="w-full py-6 px-4 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-2 transition-all group cursor-pointer border"
                                  style={{
                                    background: 'linear-gradient(135deg, rgba(232, 116, 29, 0.06), rgba(212, 175, 55, 0.06))',
                                    color: 'var(--accent-primary)',
                                    borderColor: 'rgba(232, 116, 29, 0.25)',
                                  }}
                                >
                                  <FiFileText size={24} className="group-hover:scale-110 transition-transform" />
                                  <span>View Certification PDF</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  aria-label={`Enlarge certificate: ${exp.role || exp.company}`}
                                  className="relative group w-full max-w-[280px] mx-auto bg-white cursor-pointer overflow-hidden rounded-xl border transition-all"
                                  style={{ borderColor: 'var(--border)' }}
                                  onClick={() => setSelectedCert({ url: fullUrl, title: exp.role || exp.company, isPdf: false })}
                                >
                                  <img 
                                    src={fullUrl} 
                                    className="w-full h-36 sm:h-40 object-contain group-hover:scale-[1.03] transition-transform duration-500 rounded-xl"
                                    alt=""
                                    loading="lazy"
                                  />
                                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                                    style={{ background: 'rgba(26, 20, 16, 0.5)', backdropFilter: 'blur(2px)' }}>
                                    <span className="px-3.5 py-1.5 rounded-full text-[10px] mono uppercase font-bold tracking-wider"
                                      style={{ background: 'rgba(250, 244, 239, 0.2)', color: '#FAF4EF', border: '1px solid rgba(250, 244, 239, 0.3)' }}>
                                      View certificate
                                    </span>
                                  </div>
                                </button>
                              );
                            })()}
                          </div>
                        </div>
                      )}

                    </div>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {selectedCert && (
        <Lightbox title={selectedCert.title} href={selectedCert.url} onClose={() => setSelectedCert(null)}>
          {selectedCert.isPdf
            ? <iframe src={`${selectedCert.url}#toolbar=0`} title={`Certificate: ${selectedCert.title}`} className="h-[70vh] w-full rounded-lg bg-white" />
            : <img src={selectedCert.url} alt={`Certificate: ${selectedCert.title}`} className="max-h-[75vh] max-w-full rounded-lg object-contain" />}
        </Lightbox>
      )}
    </section>
  );
}
