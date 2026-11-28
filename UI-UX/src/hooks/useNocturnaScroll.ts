import { useEffect, useState } from 'react';

/**
 * Nocturna smooth wheel glide for pointer-fine desktop devices.
 * Respects inner scrollable containers (modals, audit log) and reduced motion.
 */
export function useSmoothWheel() {
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }

    let target = window.scrollY;
    let current = window.scrollY;
    let last = 0;
    let running = false;
    let rafId = 0;

    const hasInnerScroll = (node: EventTarget | null, dy: number): boolean => {
      let el = node instanceof HTMLElement ? node : null;
      while (el && el !== document.body && el !== document.documentElement) {
        const style = window.getComputedStyle(el);
        if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight) {
          if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) {
            return true;
          }
        }
        el = el.parentElement;
      }
      return false;
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      current += (target - current) * (1 - Math.exp(-5.3 * dt));
      if (Math.abs(target - current) < 0.5) {
        current = target;
      }
      window.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior });
      if (current !== target) {
        rafId = requestAnimationFrame(step);
      } else {
        running = false;
      }
    };

    const onWheel = (event: WheelEvent) => {
      // Skip if modal locked body scroll, pinch-zooming, horizontal scroll, or inside inner scroller
      if (
        document.body.style.overflow === 'hidden' ||
        event.ctrlKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        hasInnerScroll(event.target, event.deltaY)
      ) {
        return;
      }

      event.preventDefault();
      if (!running) {
        target = current = window.scrollY;
      }
      const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? window.innerHeight : 1;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      target = Math.max(0, Math.min(maxScroll, target + event.deltaY * unit * 0.95));

      if (!running) {
        running = true;
        last = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
}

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
