import { useEffect } from 'react';
import Lenis from 'lenis';

const SCROLL_SECONDS = 0.8;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

let lenis: Lenis | null = null;
let autoScrollUntil = 0;
const listeners = new Set<(sectionId: string) => void>();

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Smooths the mouse wheel only. Touch screens scroll natively, which is already
 * smooth and costs a phone nothing, and so does anyone who asked for less motion.
 */
export function useLenis() {
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    const instance = new Lenis({ lerp: 0.14, autoRaf: true });
    lenis = instance;
    return () => { instance.destroy(); lenis = null; };
  }, []);

  // The visitor always wins: touching the page ends any scroll we started.
  useEffect(() => {
    const stop = () => { autoScrollUntil = 0; };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    return () => { window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); };
  }, []);
}

/** True while a clicked link is still travelling, so passing sections are not highlighted. */
export const isAutoScrolling = () => performance.now() < autoScrollUntil;

export function onSectionScroll(listener: (sectionId: string) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function scrollToSection(element: HTMLElement, instant = false) {
  const jump = instant || prefersReducedMotion();
  const top = Math.max(0, element.getBoundingClientRect().top + window.scrollY - 64);
  autoScrollUntil = jump ? 0 : performance.now() + SCROLL_SECONDS * 1000 + 150;
  listeners.forEach(listener => listener(element.id));
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(top, { duration: SCROLL_SECONDS, easing: easeOut, force: true, immediate: jump });
  } else {
    window.scrollTo({ top, behavior: jump ? 'instant' : 'smooth' });
  }
}

export function jumpTo(top: number) {
  autoScrollUntil = 0;
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(top, { immediate: true, force: true });
  } else {
    window.scrollTo({ top, behavior: 'instant' });
  }
}
