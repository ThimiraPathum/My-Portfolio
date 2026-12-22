export interface SiteLink { label: string; route: string; sectionId: string }

/** One list for the navigation, the footer and anchor scrolling, in the order the homepage shows them. */
export const siteLinks: SiteLink[] = [
  { label: 'Home', route: '/', sectionId: 'home-section' },
  { label: 'Projects', route: '/projects', sectionId: 'projects-section' },
  { label: 'About', route: '/about', sectionId: 'about-section' },
  { label: 'Skills', route: '/skills', sectionId: 'skills-section' },
  { label: 'Education', route: '/experience', sectionId: 'experience-section' },
  { label: 'Blog', route: '/blog', sectionId: 'blog-preview-section' },
  { label: 'Contact', route: '/contact', sectionId: 'contact-section' },
];

export const sectionIds = siteLinks.map(link => link.sectionId);

/** On the homepage a link scrolls to its section; anywhere else it opens the page. */
export const linkTarget = (link: SiteLink, pathname: string) =>
  pathname === '/' ? { pathname: '/', hash: `#${link.sectionId}` } : link.route;
