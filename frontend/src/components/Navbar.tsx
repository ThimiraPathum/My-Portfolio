import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiX } from 'react-icons/fi';
import Brand from './Brand';
import ResumeLink from './ResumeLink';
import { useSettings } from '../context/useSettings';
import { useActiveSection } from '../hooks/useActiveSection';
import { usePublishedBlogs } from '../hooks/usePublishedBlogs';
import { linkTarget, siteLinks, type SiteLink } from '../lib/siteLinks';

export default function Navbar() {
  const { pathname, key } = useLocation();
  const { settings } = useSettings();
  const onHome = pathname === '/';
  const activeSection = useActiveSection(onHome);
  const hasPosts = usePublishedBlogs();
  const links = siteLinks.filter(link => link.route !== '/blog' || hasPosts);

  const [raised, setRaised] = useState(() => window.scrollY > 8);
  // Tied to the current page, so following any link closes the menu.
  const [menuKey, setMenuKey] = useState<string | null>(null);
  const menuOpen = menuKey === key;
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => setRaised(window.scrollY > 8);
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuKey(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      close();
      toggle.current?.focus();
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', close);
    return () => {
      root.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', close);
    };
  }, [menuOpen]);

  const current = (link: SiteLink) => {
    if (onHome) return link.sectionId === activeSection ? 'true' as const : undefined;
    if (link.route === pathname) return 'page' as const;
    const inside = link.route === '/projects' ? pathname.startsWith('/project/') : link.route !== '/' && pathname.startsWith(`${link.route}/`);
    return inside ? 'true' as const : undefined;
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav aria-label="Main" className="site-nav" data-raised={raised || menuOpen}>
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Link to={linkTarget(siteLinks[0], pathname)} onClick={() => setMenuKey(null)} className="flex min-w-0 items-center">
            <Brand name={settings.home_name || 'Thimira Pathum'} />
          </Link>

          <div className="hidden items-center lg:flex">
            {links.map(link => (
              <Link key={link.route} to={linkTarget(link, pathname)} aria-current={current(link)} className="nav-link">{link.label}</Link>
            ))}
            <ResumeLink label="CV" className="nav-link ml-3 gap-2 border-l border-line pl-6" />
          </div>

          <button ref={toggle} type="button" className="icon-button -mr-2.5 lg:hidden" onClick={() => setMenuKey(menuOpen ? null : key)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation">
            {menuOpen ? <FiX size={23} /> : <FiMenu size={23} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div key="menu" className="absolute inset-x-0 top-16 lg:hidden"
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18, ease: 'easeOut' }}>
            <button type="button" tabIndex={-1} aria-hidden="true" className="absolute inset-x-0 top-0 h-dvh cursor-default bg-charcoal-deep/30" onClick={() => setMenuKey(null)} />
            <div id="mobile-navigation" className="menu-panel relative" data-lenis-prevent>
              <div className="wrap pb-6">
                {links.map(link => (
                  <Link key={link.route} to={linkTarget(link, pathname)} onClick={() => setMenuKey(null)} aria-current={current(link)} className="menu-link">{link.label}</Link>
                ))}
                <ResumeLink className="btn-outline mt-6 w-full" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
