import { useEffect } from 'react';

/**
 * useScrollReveal Hook (Animation A8)
 * Automatically observes all elements with [data-reveal] attribute using IntersectionObserver.
 * Uses a MutationObserver as well so lazy-loaded Suspense routes and dynamic sections
 * are always observed and never left stuck at opacity: 0.
 * Respects prefers-reduced-motion by making all elements visible immediately.
 */
export function useScrollReveal(routeKey?: string) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const isReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revealAll = (nodes: NodeListOf<HTMLElement> | HTMLElement[]) => {
      nodes.forEach((el) => el.classList.add('is-visible'));
    };

    if (isReduced || typeof IntersectionObserver === 'undefined') {
      revealAll(document.querySelectorAll<HTMLElement>('[data-reveal]'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.02,
        rootMargin: '0px 0px -2% 0px',
      }
    );

    const observePending = () => {
      const elements = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)');
      const vh = window.innerHeight || 800;
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        // Immediately reveal anything already in or above the viewport
        if (rect.height > 0 && rect.top <= vh * 0.98) {
          el.classList.add('is-visible');
        } else {
          observer.observe(el);
        }
      });
    };

    observePending();

    let mutObserver: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      mutObserver = new MutationObserver(() => {
        observePending();
      });
      mutObserver.observe(document.body, { childList: true, subtree: true });
    }

    // Re-check after scroll events in case rapid scrolling or tall sections skipped threshold
    window.addEventListener('scroll', observePending, { passive: true });

    return () => {
      observer.disconnect();
      mutObserver?.disconnect();
      window.removeEventListener('scroll', observePending);
    };
  }, [routeKey]);
}
