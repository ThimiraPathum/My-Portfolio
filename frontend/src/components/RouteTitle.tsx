import { useLocation } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const titles: Record<string, string> = {
  '/': 'Thimira Pathum',
  '/about': 'About',
  '/projects': 'Projects',
  '/skills': 'Skills',
  '/experience': 'Education & Qualifications',
  '/contact': 'Contact',
  '/blog': 'Blog',
};

/** Project and article pages set their own title once their content has loaded. */
export default function RouteTitle() {
  const { pathname } = useLocation();
  useDocumentTitle(titles[pathname.replace(/(.)\/+$/, '$1')]);
  return null;
}
