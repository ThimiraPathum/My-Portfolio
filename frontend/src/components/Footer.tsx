import { usePublishedBlogs } from '../hooks/usePublishedBlogs';
import Brand from './Brand';
import { useSettings } from '../context/useSettings';
import { FiGithub, FiLinkedin, FiMail, FiCode } from 'react-icons/fi';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const quickLinks = [
  { label: 'Home', route: '/', sectionId: 'home-section' },
  { label: 'About', route: '/about', sectionId: 'about-section' },
  { label: 'Projects', route: '/projects', sectionId: 'projects-section' },
  { label: 'Skills', route: '/skills', sectionId: 'skills-section' },
  { label: 'Education', route: '/experience', sectionId: 'experience-section' },
  { label: 'Blog', route: '/blog' },
  { label: 'Contact', route: '/contact', sectionId: 'contact-section' },
];

export default function Footer() {
  const { settings } = useSettings();
  const socials = [
    { icon: FiGithub, href: settings.social_github, label: 'GitHub' },
    { icon: FiLinkedin, href: settings.social_linkedin, label: 'LinkedIn' },
    { icon: FiMail, href: settings.social_email ? 'mailto:' + settings.social_email : '', label: 'Email' },
  ].filter(social => social.href);
  const location = useLocation();
  const hasPosts = usePublishedBlogs();

  const linkTo = (item: typeof quickLinks[0]) => location.pathname === '/' && item.sectionId
    ? { pathname: '/', hash: `#${item.sectionId}` }
    : item.route;

  return (
    <footer style={{ borderTop: '1px solid rgba(212, 175, 55, 0.15)', background: 'var(--bg-primary)' }}>
      <div className="site-container pt-12 pb-6">

        {/* Top — stacked on mobile, 3 cols on md+ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Brand name={settings.home_name || 'Thimira Pathum'} />
            </div>

            <div className="flex items-center gap-2">
              {socials.map(({ icon: Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  target={label === 'Email' ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={label}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors duration-200 flex-shrink-0"
                  style={{ border: '1px solid rgba(212, 175, 55, 0.2)', color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--accent-primary)';
                    e.currentTarget.style.borderColor = 'rgba(232, 116, 29, 0.4)';
                    e.currentTarget.style.background = 'rgba(232, 116, 29, 0.06)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-secondary)';
                    e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.2)';
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <Icon size={18} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <div className="mono text-xs font-semibold tracking-widest mb-4" style={{ color: 'var(--accent-primary)' }}>
              NAVIGATION
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
              {quickLinks.filter(item => item.route !== '/blog' || hasPosts).map((item) => (
                <li key={item.label}>
                  <Link to={linkTo(item)} className="footer-link">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Let's Connect */}
          <div>
            <div className="mono text-xs font-semibold tracking-widest mb-4" style={{ color: 'var(--accent-primary)' }}>
              LET'S CONNECT
            </div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full animate-pulse flex-shrink-0" style={{ background: '#6BA576' }} />
              <span className="mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                Open for internships & projects
              </span>
            </div>
            <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
              Have an idea or opportunity? I'd love to hear from you.
            </p>
            {settings.social_email
              ? <a href={`mailto:${settings.social_email}`} className="btn-gradient inline-flex min-h-11 items-center rounded-lg px-5 text-sm">Say Hello →</a>
              : <Link to="/contact" className="btn-gradient inline-flex min-h-11 items-center rounded-lg px-5 text-sm">Say Hello →</Link>}
          </div>
        </div>

        {/* Divider */}
        <div
          className="h-px w-full rounded-full mb-5"
          style={{ background: 'linear-gradient(to right, transparent, rgba(212,175,55,0.3), transparent)' }}
        />

        {/* Bottom bar — stacked center on mobile */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-1.5">
            <FiCode size={11} style={{ color: 'var(--accent-primary)' }} />
            <span className="mono text-xs" style={{ color: 'var(--text-secondary)' }}>
              © {new Date().getFullYear()} {settings.home_name || 'Thimira Pathum'}. All rights reserved.
            </span>
          </div>

        </div>

      </div>
    </footer>
  );
}
