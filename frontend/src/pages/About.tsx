import { Link, useLocation } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import MarkdownRenderer from '../components/MarkdownRenderer';
import Reveal from '../components/Reveal';
import SectionTitle from '../components/SectionTitle';
import { useSettings } from '../context/useSettings';
import { shortParagraphs } from '../lib/text';

const areas = [
  { title: 'AI and machine learning', text: 'Models built with Python, Scikit-learn, TensorFlow and PyTorch, backed by data analysis and visualisation.' },
  { title: 'Full-stack development', text: 'Responsive interfaces and APIs with React, TypeScript, FastAPI and Laravel, on relational and NoSQL databases.' },
  { title: 'LLMs and agentic AI', text: 'Local and cloud language models, and multi-step workflows with LangChain, LangGraph and Ollama.' },
  { title: 'DevOps and cloud', text: 'Applications packaged and deployed with Docker, GitHub Actions and Linux, on Azure and AWS.' },
];

const defaultJourney = 'I started out as an industrial mechanic. Preventive maintenance and troubleshooting taught me a careful, hands-on way of working, and I brought it with me into software engineering.';
const defaultBio = "I'm an ICT undergraduate at the University of Colombo, working on AI/ML engineering and full-stack software through academic and personal projects.";

export default function About() {
  const { settings } = useSettings();
  const onHome = useLocation().pathname === '/';
  const journey = settings.about_journey ?? defaultJourney;

  return (
    <section id="about-section" className="section">
      <div className="wrap split">
        <SectionTitle title="About me" />
        <Reveal className="max-w-[46rem]">
          {journey && <p className="font-reading text-[1.375rem] leading-[1.5] sm:text-[1.625rem]">{journey}</p>}
          <MarkdownRenderer content={shortParagraphs(settings.about_bio || defaultBio)} className={`text-[1.0625rem] leading-[1.75] text-soft ${journey ? 'mt-7' : ''}`} />
          {onHome ? (
            <Link to="/about" className="text-link mt-5 inline-flex min-h-11 items-center gap-2 text-[0.9375rem]">What I work on <FiArrowRight className="arrow" size={16} aria-hidden="true" /></Link>
          ) : (
            <>
              <h2 className="mt-14 text-2xl font-semibold tracking-tight">What I work on</h2>
              <dl className="mt-5 border-t border-line-strong">
                {areas.map(area => (
                  <div key={area.title} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
                    <dt className="font-semibold">{area.title}</dt>
                    <dd className="text-soft">{area.text}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/projects" className="btn-primary">View projects</Link>
                <Link to="/contact" className="btn-outline">Contact me</Link>
              </div>
            </>
          )}
        </Reveal>
      </div>
    </section>
  );
}
