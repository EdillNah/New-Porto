import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export interface UseLenisOptions {
  enabled?: boolean;
  duration?: number;
  smoothWheel?: boolean;
  anchorOffset?: number;
}

export interface UseLenisResult {
  lenisRef: RefObject<Lenis | null>;
  isActive: boolean;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener('change', callback);
  return () => mediaQuery.removeEventListener('change', callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

/**
 * Synchronizes a Lenis smooth-scroll instance with GSAP's ticker and ScrollTrigger.
 * Disables smooth scroll hijacking when `enabled` is false or reduced motion is preferred.
 */
export function useLenis(options: UseLenisOptions = {}): UseLenisResult {
  const {
    enabled = true,
    duration = 1.1,
    smoothWheel = true,
    anchorOffset = -64,
  } = options;
  const lenisRef = useRef<Lenis | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const isActive = enabled && !prefersReducedMotion;

  useEffect(() => {
    if (!isActive || typeof window === 'undefined') {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration,
      smoothWheel,
      autoRaf: false,
      anchors: { offset: anchorOffset },
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    const onScroll = () => {
      ScrollTrigger.update();
    };

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    lenis.on('scroll', onScroll);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenisRef.current = lenis;

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isActive, duration, smoothWheel, anchorOffset]);

  return { lenisRef, isActive };
}
