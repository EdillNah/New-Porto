import type { RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface BatchRevealSpec {
  readonly selector: string;
  readonly enterFrom: gsap.TweenVars;
  readonly leaveTo: gsap.TweenVars;
  readonly duration: number;
  readonly stagger: number;
  readonly ease: string;
}

const BIDIRECTIONAL_BATCHES: readonly BatchRevealSpec[] = [
  {
    selector: '[data-reveal="slide-left"]',
    enterFrom: { x: -26, autoAlpha: 0 },
    leaveTo: { x: -16, autoAlpha: 0 },
    duration: 0.72,
    stagger: 0.08,
    ease: 'power3.out',
  },
  {
    selector: '[data-reveal="slide-right"]',
    enterFrom: { x: 26, autoAlpha: 0 },
    leaveTo: { x: 16, autoAlpha: 0 },
    duration: 0.72,
    stagger: 0.09,
    ease: 'power3.out',
  },
  {
    selector: '[data-reveal="card-cascade"]',
    enterFrom: { y: 20, scale: 0.96, autoAlpha: 0 },
    leaveTo: { y: -14, scale: 0.98, autoAlpha: 0 },
    duration: 0.62,
    stagger: 0.07,
    ease: 'power3.out',
  },
  {
    selector: '[data-reveal="timeline-step"]',
    enterFrom: { x: -20, autoAlpha: 0 },
    leaveTo: { x: -12, autoAlpha: 0 },
    duration: 0.68,
    stagger: 0.09,
    ease: 'expo.out',
  },
  {
    selector: '[data-reveal="item"]',
    enterFrom: { y: 18, autoAlpha: 0 },
    leaveTo: { y: -14, autoAlpha: 0 },
    duration: 0.66,
    stagger: 0.06,
    ease: 'power3.out',
  },
];

function registerBidirectionalBatch(spec: BatchRevealSpec): void {
  const elements = gsap.utils.toArray<HTMLElement>(spec.selector);
  if (elements.length === 0) {
    return;
  }

  gsap.set(elements, spec.enterFrom);

  const revealIn = (batch: Element[]) => {
    gsap.to(batch, {
      x: 0,
      y: 0,
      scale: 1,
      autoAlpha: 1,
      duration: spec.duration,
      stagger: spec.stagger,
      ease: spec.ease,
      overwrite: 'auto',
    });
  };

  ScrollTrigger.batch(elements, {
    start: 'top 90%',
    end: 'bottom 6%',
    onEnter: revealIn,
    onEnterBack: revealIn,
    onLeave: (batch) => {
      gsap.to(batch, {
        ...spec.leaveTo,
        duration: 0.42,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    },
    onLeaveBack: (batch) => {
      gsap.to(batch, {
        ...spec.enterFrom,
        duration: 0.42,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    },
  });
}

/**
 * Applies bidirectional, GPU-composited scroll choreography scoped to a section container.
 * Plays smoothly both when scrolling down (onEnter) and scrolling back up (onEnterBack),
 * while respecting prefers-reduced-motion via gsap.matchMedia() with automatic cleanup.
 *
 * Supported [data-reveal] variants:
 * - "line"          : left-to-right hairline draw
 * - "heading"       : horizontal editorial clip-path sweep for Heading-1 Antonio titles
 * - "slide-left"    : left-column horizontal slide-in
 * - "slide-right"   : right-column staggered horizontal cascade
 * - "card-cascade"  : tactile depth scale + lift stagger for workflow/spec items
 * - "timeline-step" : timeline axis directional slide-in
 * - "wordmark"      : monumental footer wordmark rise
 * - "item"          : default clean editorial fade-lift
 */
export function useEditorialReveal(
  scopeRef: RefObject<HTMLElement | null>,
): void {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const lines = gsap.utils.toArray<HTMLElement>('[data-reveal="line"]');
        lines.forEach((line) => {
          gsap.fromTo(
            line,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              duration: 0.85,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: line,
                start: 'top 92%',
                end: 'bottom 6%',
                toggleActions: 'play reverse play reverse',
              },
            },
          );
        });

        const headings = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="heading"]',
        );
        headings.forEach((heading) => {
          gsap.fromTo(
            heading,
            {
              clipPath: 'inset(0 100% 0 0)',
              y: 16,
              autoAlpha: 0.2,
            },
            {
              clipPath: 'inset(0 0% 0 0)',
              y: 0,
              autoAlpha: 1,
              duration: 0.85,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: heading,
                start: 'top 92%',
                end: 'bottom 2%',
                toggleActions: 'play reverse play reverse',
              },
            },
          );
        });

        const wordmarks = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="wordmark"]',
        );
        wordmarks.forEach((wordmark) => {
          gsap.fromTo(
            wordmark,
            { y: 42, autoAlpha: 0.15 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.9,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: wordmark,
                start: 'top 96%',
                end: 'bottom 2%',
                toggleActions: 'play reverse play reverse',
              },
            },
          );
        });

        for (const spec of BIDIRECTIONAL_BATCHES) {
          registerBidirectionalBatch(spec);
        }
      });
    },
    { scope: scopeRef },
  );
}
