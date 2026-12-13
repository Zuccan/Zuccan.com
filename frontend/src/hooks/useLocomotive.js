import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Custom hook to initialize ultra-smooth modern scrolling (Lenis/Locomotive engine)
 */
export const useLocomotive = () => {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,
    });

    window.__zuccanoLenis = lenis;

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    const animId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animId);
      if (window.__zuccanoLenis === lenis) {
        window.__zuccanoLenis = null;
      }
      lenis.destroy();
    };
  }, []);
};
