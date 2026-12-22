import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { jumpTo, scrollToSection } from '../hooks/useLenis';
import { sectionIds } from '../lib/siteLinks';

const MAX_WAIT = 4000;
const positions = new Map<string, number>();

/** Opens pages at the top, follows section links, and returns to where the visitor was on Back. */
export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const navigation = useNavigationType();
  const previousPath = useRef<string | null>(null);

  // The first page of a visit and a typed-in #link share the key "default", so the address is part of the name.
  const place = `${key}${pathname}${hash}`;

  useEffect(() => {
    const saved = navigation === 'POP' ? positions.get(place) : undefined;
    const samePage = previousPath.current === pathname;
    previousPath.current = pathname;
    const sectionId = pathname === '/' && sectionIds.includes(hash.slice(1)) ? hash.slice(1) : null;

    let settled = false;
    // Content above the target may still be loading, so try again as the page changes.
    const attempt = () => {
      if (settled) return;
      if (saved !== undefined) {
        if (document.documentElement.scrollHeight - window.innerHeight < saved - 1) return;
        finish();
        jumpTo(saved);
      } else if (sectionId) {
        const target = document.getElementById(sectionId);
        if (!target) return;
        const loadingAbove = [...document.querySelectorAll('[aria-busy="true"]')]
          .some(element => element === target || Boolean(element.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING));
        if (loadingAbove) return;
        finish();
        scrollToSection(target, !samePage);
      } else {
        finish();
        jumpTo(0);
      }
    };
    const observer = new MutationObserver(() => requestAnimationFrame(attempt));
    const finish = () => {
      settled = true;
      observer.disconnect();
      clearTimeout(timer);
      window.removeEventListener('wheel', finish);
      window.removeEventListener('touchstart', finish);
      window.removeEventListener('keydown', finish);
    };
    // A visitor who has started scrolling should not be pulled somewhere else.
    const timer = setTimeout(finish, MAX_WAIT);
    window.addEventListener('wheel', finish, { passive: true });
    window.addEventListener('touchstart', finish, { passive: true });
    window.addEventListener('keydown', finish);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy'] });
    const frame = requestAnimationFrame(attempt);

    const remember = () => { if (settled) positions.set(place, window.scrollY); };
    window.addEventListener('scroll', remember, { passive: true });
    return () => {
      finish();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', remember);
    };
  }, [pathname, hash, place, navigation]);

  return null;
}
