import { useEffect, useState } from 'react';
import { sectionIds } from '../lib/siteLinks';
import { isAutoScrolling, onSectionScroll } from './useLenis';

/** The homepage section being read, or the one a clicked link is travelling to. */
export function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState(sectionIds[0]);

  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      if (isAutoScrolling()) return;
      const present = sectionIds.flatMap(id => document.getElementById(id) ?? []);
      const page = document.documentElement;
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= page.scrollHeight - 2;
      const line = window.innerHeight * 0.3;
      const current = atEnd ? present.at(-1) : present.filter(element => element.getBoundingClientRect().top <= line).at(-1);
      setActive(current?.id ?? sectionIds[0]);
    };
    const frame = requestAnimationFrame(update);
    const stopListening = onSectionScroll(setActive);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      stopListening();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [enabled]);

  return active;
}
