import type { AppId } from '../data/portfolio';
import { prefersReducedMotion } from './utils';

const HEADER_OFFSET = 64;

export function sectionIdForApp(id: AppId): string {
  return `app-${id}`;
}

/** Scroll the page so the app section sits just below the fixed top bar. */
export function scrollToApp(id: AppId, smooth = true): void {
  const el = document.getElementById(sectionIdForApp(id));
  if (!el) return;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET);
  window.scrollTo({
    top,
    behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'instant',
  });
}
