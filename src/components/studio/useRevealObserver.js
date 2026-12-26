import { useEffect } from 'react';
import { useReducedMotion } from '../../lib/useReducedMotion';

export function useRevealObserver(containerRef, depKey) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = containerRef?.current;
    if (!root) return undefined;
    const els = [...root.querySelectorAll('.st-rv')];
    if (!els.length) return undefined;

    const markRevealed = (el) => {
      el.classList.add('in');
      el.dataset.revealed = 'true';
    };

    if (reduced || typeof IntersectionObserver === 'undefined') {
      els.forEach(markRevealed);
      return undefined;
    }

    const revealInView = () => {
      const vh = window.innerHeight || 900;
      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh) markRevealed(el);
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            markRevealed(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    els.forEach((el) => io.observe(el));
    const raf = requestAnimationFrame(revealInView);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [containerRef, depKey, reduced]);
}
