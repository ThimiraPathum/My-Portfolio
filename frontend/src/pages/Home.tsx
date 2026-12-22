import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getSafeUrl } from '../api';
import FeaturedProjects from '../components/FeaturedProjects';
import MarkdownRenderer from '../components/MarkdownRenderer';
import RecentBlogs from '../components/RecentBlogs';
import ResumeLink from '../components/ResumeLink';
import { useSettings } from '../context/useSettings';
import About from './About';
import Contact from './Contact';
import Experience from './Experience';
import Skills from './Skills';

const entrance = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.42, ease: 'easeOut' } } as const;

export default function Home() {
  const { settings, isLoading } = useSettings();
  const name = settings.home_name || 'Thimira Pathum';
  const [firstName, ...rest] = name.trim().split(/\s+/);
  const summary = settings.home_summary || 'ICT undergraduate at the University of Colombo. I build full-stack and AI applications, including MarketMentor with Python, FastAPI and React.';
  const socials = [
    { label: 'GitHub', href: settings.social_github },
    { label: 'LinkedIn', href: settings.social_linkedin },
    { label: 'Email', href: settings.social_email ? `mailto:${settings.social_email}` : '' },
  ].filter(social => social.href);

  // First visit only: hold the photo back rather than swapping one portrait for another.
  const photoPending = isLoading && !settings.profile_photo;

  return (
    <div className="home">
      <section id="home-section" className="hero">
        <motion.div {...entrance} className="wrap hero-grid">
          <h1 className="hero-name">{firstName}{rest.length > 0 && <><br />{rest.join(' ')}</>}</h1>
          <div className="portrait">
            {photoPending ? <div className="aspect-[4/5]" /> : (
              <img src={settings.profile_photo ? getSafeUrl(settings.profile_photo) : '/profile.webp'} alt={name} width={1000} height={1250} fetchPriority="high"
                onError={event => { if (event.currentTarget.getAttribute('src') !== '/profile.webp') event.currentTarget.src = '/profile.webp'; }} />
            )}
          </div>
          <div className="hero-body mt-6 md:mt-7">
            <MarkdownRenderer content={summary} className="max-w-[34rem] text-[1.0625rem] leading-relaxed text-soft md:text-lg" />
            <p className="mt-4 flex items-start gap-2.5 text-[0.9375rem] font-semibold">
              <span aria-hidden="true" className="mt-[0.5em] h-[7px] w-[7px] shrink-0 rounded-full bg-gold" />
              {settings.home_status || 'Open to internships · AI/ML & Software Engineering'}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:flex md:mt-8">
              <Link to="/#projects-section" className="btn-primary px-4 sm:px-6">View projects</Link>
              <ResumeLink className="btn-outline px-4 sm:px-6" />
            </div>
            <ul className="mt-4 flex min-h-11 flex-wrap gap-x-6 text-[0.9375rem] md:mt-6">
              {socials.map(({ label, href }) => (
                <li key={label}><a href={href} target={label === 'Email' ? undefined : '_blank'} rel="noreferrer" className="quiet-link inline-flex min-h-11 items-center font-semibold">{label}</a></li>
              ))}
            </ul>
          </div>
        </motion.div>
      </section>

      <FeaturedProjects />
      <About />
      <Skills />
      <Experience />
      <RecentBlogs />
      <Contact />
    </div>
  );
}
