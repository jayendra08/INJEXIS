import { useEffect, useState } from 'react';

/**
 * Nocturna nav auto-hide: hides when scrolling down past threshold, returns on scroll up.
 */
export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let currentHidden = false;

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) < 6 && y > 8) return;
      const shouldHide = delta > 0 && y > window.innerHeight * 0.35;
      if (shouldHide !== currentHidden) {
        currentHidden = shouldHide;
        setHidden(shouldHide);
      }
      last = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return hidden;
}
