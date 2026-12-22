import { Link, useLocation } from 'react-router-dom';
import { FiGithub, FiLinkedin } from 'react-icons/fi';
import Brand from './Brand';
import { useSettings } from '../context/useSettings';
import { usePublishedBlogs } from '../hooks/usePublishedBlogs';
import { linkTarget, siteLinks } from '../lib/siteLinks';

export default function Footer() {
  const { settings } = useSettings();
  const { pathname } = useLocation();
  const hasPosts = usePublishedBlogs();
  const name = settings.home_name || 'Thimira Pathum';
  const socials = [
    { icon: FiGithub, href: settings.social_github, label: 'GitHub' },
    { icon: FiLinkedin, href: settings.social_linkedin, label: 'LinkedIn' },
  ].filter(social => social.href);

  return (
    <footer className="site-footer">
      <div className="wrap pt-12 pb-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <Brand name={name} />
          <nav aria-label="Footer" className="-mx-2 flex flex-wrap text-[0.9375rem]">
            {siteLinks.filter(link => link.route !== '/blog' || hasPosts).map(link => (
              <Link key={link.route} to={linkTarget(link, pathname)} className="quiet-link inline-flex min-h-11 items-center px-2 sm:px-3">{link.label}</Link>
            ))}
          </nav>
        </div>
        <div className="mt-8 flex flex-col-reverse gap-5 border-t border-gold/40 pt-6 text-sm text-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {name}</p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {settings.social_email && <a href={`mailto:${settings.social_email}`} className="mr-2 inline-flex min-h-11 items-center text-gold-text hover:underline hover:underline-offset-4">{settings.social_email}</a>}
            {socials.map(({ icon: Icon, href, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="inline-flex h-11 w-11 items-center justify-center text-soft hover:text-gold-text"><Icon size={19} /></a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
