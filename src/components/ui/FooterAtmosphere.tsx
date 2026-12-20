import { useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useTheme } from '../../hooks/useTheme';

gsap.registerPlugin(useGSAP);

const FOOTER_ATMOSPHERE_PARAMS = {
  beamPosition: 'Focused center-right vertical-diagonal highlight (at 57% 66%)',
  beamAngleDeg: -16,
  beamOpacityNight: 0.34,
  halftoneSpacingPx: 7,
  halftoneOpacityNight: 0.20,
  asciiCellSpacing: '23.4px x 24px (JetBrains Mono 11.5px)',
  asciiOpacityAmbient: 0.035,
  asciiOpacityHighlight: 0.36,
  asciiShimmerFps: 7,
  filmGrainOpacityNight: 0.04,
} as const;

const ASCII_CHARSET: readonly string[] = [
  'A', 'E', 'S', 'X', '0', '1', '2', '3', '5', '7', '8', '9',
  '#', '$', '%', '&', '*', '+', '?', '/', '=',
];

const ASCII_COLS = 74;
const ASCII_ROWS = 36;
const ASCII_FRAME_MS = Math.round(
  1000 / FOOTER_ATMOSPHERE_PARAMS.asciiShimmerFps,
);

function mixCellHash(index: number): number {
  let h = (index + 0x9e3779b9) | 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function buildInitialAsciiGrid(): string[] {
  const buffer = new Array<string>(ASCII_ROWS * ASCII_COLS);
  for (let row = 0; row < ASCII_ROWS; row += 1) {
    for (let col = 0; col < ASCII_COLS; col += 1) {
      const idx = row * ASCII_COLS + col;
      // Independent per-cell hash avoids horizontal striping patterns
      const hash = mixCellHash(row * 131 + col * 17 + idx);
      buffer[idx] = ASCII_CHARSET[hash % ASCII_CHARSET.length] ?? '.';
    }
  }
  return buffer;
}

function formatAsciiRows(buffer: readonly string[]): string {
  const lines = new Array<string>(ASCII_ROWS);
  for (let row = 0; row < ASCII_ROWS; row += 1) {
    const start = row * ASCII_COLS;
    lines[row] = buffer.slice(start, start + ASCII_COLS).join('');
  }
  return lines.join('\n');
}

export interface FooterAtmosphereProps {
  readonly containerRef: RefObject<HTMLElement | null>;
  readonly variant?: 'footer' | 'hero';
}

/**
 * Shared pure CSS/SVG + throttled DOM ASCII atmosphere bookend for both Hero and Footer:
 * - Focused luminous vertical-diagonal highlight (-16deg) + grainy mesh gradient
 * - Continuous non-tiling SVG feTurbulence grainy gradient underneath real JetBrains Mono ASCII
 * - Full-field uniform 23.4x24px random ASCII grid lit selectively inside the beam & cursor hover aura
 * - Auto-pauses ambient motion, cursor listeners, and 7 FPS shimmer outside viewport / reduced motion
 */
export function FooterAtmosphere({
  containerRef,
  variant = 'footer',
}: FooterAtmosphereProps) {
  const isHero = variant === 'hero';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const meshRef = useRef<HTMLDivElement | null>(null);
  const beamFocusedRef = useRef<HTMLDivElement | null>(null);
  const beamAmbientRef = useRef<HTMLDivElement | null>(null);
  const asciiAmbientPreRef = useRef<HTMLPreElement | null>(null);
  const asciiHighlightPreRef = useRef<HTMLPreElement | null>(null);
  const asciiCursorLayerRef = useRef<HTMLDivElement | null>(null);
  const asciiCursorPreRef = useRef<HTMLPreElement | null>(null);
  const cursorHaloRef = useRef<HTMLDivElement | null>(null);
  const grainFilterId = useId();
  const { isNightMode } = useTheme();
  const [isInView, setIsInView] = useState<boolean>(false);

  const initialAsciiText = useMemo(
    () => formatAsciiRows(buildInitialAsciiGrid()),
    [],
  );

  // Observe Footer visibility so drift animations & 7 FPS ASCII shimmer pause offscreen
  useEffect(() => {
    const targetEl = containerRef.current;
    if (!targetEl || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.01 },
    );

    observer.observe(targetEl);
    return () => observer.disconnect();
  }, [containerRef]);

  // Ambient beam drift + subtle desktop cursor spotlight boost (auto-pauses offscreen)
  useGSAP(
    () => {
      if (!isInView) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (meshRef.current) {
          gsap.to(meshRef.current, {
            xPercent: 2.0,
            yPercent: -1.5,
            scale: 1.025,
            duration: 14,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }

        if (beamFocusedRef.current) {
          gsap.to(beamFocusedRef.current, {
            xPercent: 2.8,
            rotation: -14.2,
            duration: 9.0,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }

        if (beamAmbientRef.current) {
          gsap.to(beamAmbientRef.current, {
            xPercent: -2.5,
            yPercent: 1.8,
            duration: 11.5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }
      });

      mm.add(
        '(pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const footerEl = containerRef.current;
          const haloEl = cursorHaloRef.current;
          const cursorAsciiLayer = asciiCursorLayerRef.current;
          if (!footerEl || !haloEl || !cursorAsciiLayer) {
            return;
          }

          const spotProxy = { x: 0, y: 0 };
          const setHaloX = gsap.quickTo(haloEl, 'x', {
            duration: 0.45,
            ease: 'power3.out',
          });
          const setHaloY = gsap.quickTo(haloEl, 'y', {
            duration: 0.45,
            ease: 'power3.out',
          });
          const setMaskPos = gsap.quickTo(spotProxy, 'x', {
            duration: 0.35,
            ease: 'power3.out',
            onUpdate: () => {
              cursorAsciiLayer.style.setProperty('--spot-x', `${spotProxy.x}px`);
              cursorAsciiLayer.style.setProperty('--spot-y', `${spotProxy.y}px`);
            },
          });
          const setMaskPosY = gsap.quickTo(spotProxy, 'y', {
            duration: 0.35,
            ease: 'power3.out',
          });

          const onPointerMove = (event: PointerEvent) => {
            const rect = footerEl.getBoundingClientRect();
            const relX = event.clientX - rect.left;
            const relY = event.clientY - rect.top;
            setHaloX(relX);
            setHaloY(relY);
            setMaskPos(relX);
            setMaskPosY(relY);

            gsap.to([haloEl, cursorAsciiLayer], {
              autoAlpha: 1,
              duration: 0.3,
              overwrite: 'auto',
            });
          };

          const onPointerLeave = () => {
            gsap.to([haloEl, cursorAsciiLayer], {
              autoAlpha: 0,
              duration: 0.45,
              overwrite: 'auto',
            });
          };

          footerEl.addEventListener('pointermove', onPointerMove, {
            passive: true,
          });
          footerEl.addEventListener('pointerleave', onPointerLeave);

          return () => {
            footerEl.removeEventListener('pointermove', onPointerMove);
            footerEl.removeEventListener('pointerleave', onPointerLeave);
          };
        },
      );
    },
    { dependencies: [isInView, containerRef], scope: rootRef },
  );

  // Throttled ~7 FPS random character shimmer across the uniform grid (pauses offscreen)
  useEffect(() => {
    const highlightPre = asciiHighlightPreRef.current;
    const ambientPre = asciiAmbientPreRef.current;
    if (!highlightPre || !ambientPre || !isInView) {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reducedMotion) {
      return;
    }

    const buffer = buildInitialAsciiGrid();
    let rafId = 0;
    let lastStep = performance.now();
    let seed = 4242;

    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const tick = (now: number) => {
      if (now - lastStep >= ASCII_FRAME_MS) {
        lastStep = now;
        const mutCount = Math.max(48, Math.floor(buffer.length * 0.055));
        for (let m = 0; m < mutCount; m += 1) {
          const slot = Math.floor(nextRand() * buffer.length);
          const nextChar =
            ASCII_CHARSET[Math.floor(nextRand() * ASCII_CHARSET.length)];
          if (nextChar) {
            buffer[slot] = nextChar;
          }
        }
        const nextText = formatAsciiRows(buffer);
        highlightPre.textContent = nextText;
        ambientPre.textContent = nextText;
        if (asciiCursorPreRef.current) {
          asciiCursorPreRef.current.textContent = nextText;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView]);

  const sharedPreClass =
    'm-0 min-w-full select-none font-mono text-[11.5px] leading-[24px] tracking-[16.5px] whitespace-pre';

  const outerMask = isHero
    ? 'linear-gradient(180deg, black 0%, black 68%, rgba(0, 0, 0, 0.44) 88%, transparent 100%)'
    : 'linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.24) 18%, black 42%, black 92%, transparent 100%)';

  const centerFocus = isHero ? '59% 50%' : '57% 66%';

  return (
    <div
      ref={rootRef}
      data-testid={isHero ? 'hero-atmosphere' : 'footer-atmosphere'}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        maskImage: outerMask,
        WebkitMaskImage: outerMask,
      }}
    >
      {/* Layer 1: Rich Multi-Point Grainy Mesh Gradient (deep #141414 / #041620 edges -> luminous core) */}
      <div
        ref={meshRef}
        className="absolute -inset-6 will-change-transform"
        style={{
          backgroundImage: isNightMode
            ? [
                `radial-gradient(ellipse 46% 58% at ${centerFocus}, rgba(72, 177, 234, 0.22) 0%, rgba(27, 158, 228, 0.26) 24%, rgba(21, 126, 183, 0.30) 48%, rgba(5, 32, 46, 0.45) 72%, transparent 94%)`,
                `radial-gradient(ellipse 66% 52% at ${isHero ? '54% 58%' : '52% 84%'}, rgba(59, 119, 153, 0.34) 0%, rgba(4, 22, 32, 0.60) 56%, transparent 86%)`,
              ].join(', ')
            : [
                `radial-gradient(ellipse 46% 58% at ${centerFocus}, rgba(72, 177, 234, 0.32) 0%, rgba(137, 192, 224, 0.34) 40%, transparent 82%)`,
                `radial-gradient(ellipse 66% 52% at ${isHero ? '54% 58%' : '52% 84%'}, rgba(59, 119, 153, 0.16) 0%, transparent 78%)`,
              ].join(', '),
        }}
      />

      {/* Layer 2: Focused Luminous Light Highlight (-16deg volumetric beam) */}
      <div
        ref={beamFocusedRef}
        className={`absolute h-[118%] w-[42%] -rotate-[16deg] blur-3xl will-change-transform ${
          isHero ? 'top-[2%] left-[38%]' : 'top-[4%] left-[34%]'
        } ${
          isNightMode ? 'opacity-[0.34] mix-blend-screen' : 'opacity-[0.26] mix-blend-multiply'
        }`}
        style={{
          backgroundImage: isNightMode
            ? 'linear-gradient(90deg, transparent 0%, rgba(21, 126, 183, 0.38) 22%, rgba(59, 119, 153, 0.72) 40%, rgba(72, 177, 234, 0.90) 50%, rgba(118, 197, 239, 0.95) 54%, rgba(72, 177, 234, 0.62) 66%, transparent 100%)'
            : 'linear-gradient(90deg, transparent 0%, rgba(137, 192, 224, 0.36) 24%, rgba(72, 177, 234, 0.58) 50%, rgba(137, 192, 224, 0.32) 74%, transparent 100%)',
        }}
      />

      <div
        ref={beamAmbientRef}
        className={`absolute h-[82%] w-[58%] rounded-full blur-3xl will-change-transform ${
          isHero ? '-bottom-[8%] left-[32%]' : '-bottom-[14%] left-[26%]'
        } ${
          isNightMode ? 'opacity-[0.22] mix-blend-screen' : 'opacity-[0.18]'
        }`}
        style={{
          backgroundImage: isNightMode
            ? `radial-gradient(ellipse 60% 48% at ${isHero ? '56% 52%' : '54% 58%'}, rgba(118, 197, 239, 0.62) 0%, rgba(27, 158, 228, 0.38) 44%, transparent 78%)`
            : `radial-gradient(ellipse 60% 48% at ${isHero ? '56% 52%' : '54% 58%'}, rgba(72, 177, 234, 0.42) 0%, rgba(137, 192, 224, 0.20) 48%, transparent 78%)`,
        }}
      />

      {/* Subtle desktop cursor halo following pointer smoothly */}
      <div
        ref={cursorHaloRef}
        className={`invisible absolute top-0 left-0 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl will-change-transform ${
          isNightMode ? 'mix-blend-screen' : ''
        }`}
        style={{
          backgroundImage: isNightMode
            ? 'radial-gradient(circle, rgba(118, 197, 239, 0.24) 0%, rgba(72, 177, 234, 0.14) 45%, transparent 76%)'
            : 'radial-gradient(circle, rgba(72, 177, 234, 0.22) 0%, rgba(137, 192, 224, 0.12) 48%, transparent 76%)',
        }}
      />

      {/* Layer 3: Subtle Editorial Halftone Micro-Dots masked to highlight zone */}
      <div
        className={`absolute inset-0 ${isNightMode ? 'opacity-[0.20]' : 'opacity-[0.16]'}`}
        style={{
          backgroundImage: isNightMode
            ? 'radial-gradient(circle, rgba(118, 197, 239, 0.68) 1px, transparent 1.15px)'
            : 'radial-gradient(circle, rgba(31, 93, 128, 0.45) 1px, transparent 1.15px)',
          backgroundSize: `${FOOTER_ATMOSPHERE_PARAMS.halftoneSpacingPx}px ${FOOTER_ATMOSPHERE_PARAMS.halftoneSpacingPx}px`,
          transform: 'rotate(-6deg) scale(1.06)',
          maskImage: `radial-gradient(ellipse 56% 58% at ${centerFocus}, black 12%, rgba(0, 0, 0, 0.45) 48%, transparent 84%)`,
          WebkitMaskImage: `radial-gradient(ellipse 56% 58% at ${centerFocus}, black 12%, rgba(0, 0, 0, 0.45) 48%, transparent 84%)`,
        }}
      />

      {/* Layer 4 (Below ASCII): Continuous Non-Tiling Grainy Gradient Texture */}
      <svg
        className={`absolute inset-0 h-full w-full ${
          isNightMode ? 'opacity-[0.16] mix-blend-overlay' : 'opacity-[0.09] mix-blend-multiply'
        }`}
      >
        <filter id={grainFilterId}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.72"
            numOctaves="3"
            stitchTiles="noStitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="2.6" intercept="-0.8" />
            <feFuncG type="linear" slope="2.6" intercept="-0.8" />
            <feFuncB type="linear" slope="2.6" intercept="-0.8" />
          </feComponentTransfer>
        </filter>
        <rect width="100%" height="100%" filter={`url(#${grainFilterId})`} />
      </svg>

      {/* Layer 5A (On Top of Grainy Gradient): Faint outer ambient ASCII grid */}
      <div
        className={`absolute inset-0 flex items-center justify-center overflow-hidden ${
          isNightMode ? 'opacity-[0.04]' : 'opacity-[0.04]'
        }`}
        style={{
          maskImage: `radial-gradient(ellipse 72% 70% at ${centerFocus}, black 10%, rgba(0, 0, 0, 0.45) 55%, transparent 92%)`,
          WebkitMaskImage: `radial-gradient(ellipse 72% 70% at ${centerFocus}, black 10%, rgba(0, 0, 0, 0.45) 55%, transparent 92%)`,
        }}
      >
        <pre
          ref={asciiAmbientPreRef}
          className={`${sharedPreClass} ${
            isNightMode ? 'text-[#76c5ef]' : 'text-[#1F5D80]'
          }`}
        >
          {initialAsciiText}
        </pre>
      </div>

      {/* Layer 5B (On Top of Grainy Gradient): Beam-Illuminated Uniform Random ASCII Grid */}
      <div
        className={`absolute inset-0 flex items-center justify-center overflow-hidden ${
          isNightMode ? 'opacity-[0.38]' : 'opacity-[0.26]'
        }`}
        style={{
          maskImage: `radial-gradient(ellipse 32% 62% at ${centerFocus}, black 0%, rgba(0, 0, 0, 0.86) 36%, rgba(0, 0, 0, 0.22) 66%, transparent 92%)`,
          WebkitMaskImage: `radial-gradient(ellipse 32% 62% at ${centerFocus}, black 0%, rgba(0, 0, 0, 0.86) 36%, rgba(0, 0, 0, 0.22) 66%, transparent 92%)`,
        }}
      >
        <pre
          ref={asciiHighlightPreRef}
          className={`${sharedPreClass} ${
            isNightMode ? 'text-[#A7D8F5]' : 'text-[#1F5D80]'
          }`}
        >
          {initialAsciiText}
        </pre>
      </div>

      {/* Layer 5C (On Top of Grainy Gradient): Desktop cursor spotlight illuminating ASCII cells */}
      <div
        ref={asciiCursorLayerRef}
        className={`invisible absolute inset-0 flex items-center justify-center overflow-hidden ${
          isNightMode ? 'opacity-[0.36]' : 'opacity-[0.22]'
        }`}
        style={{
          maskImage:
            'radial-gradient(190px circle at var(--spot-x, -999px) var(--spot-y, -999px), black 0%, rgba(0, 0, 0, 0.55) 45%, transparent 78%)',
          WebkitMaskImage:
            'radial-gradient(190px circle at var(--spot-x, -999px) var(--spot-y, -999px), black 0%, rgba(0, 0, 0, 0.55) 45%, transparent 78%)',
        }}
      >
        <pre
          ref={asciiCursorPreRef}
          className={`${sharedPreClass} ${
            isNightMode ? 'text-[#A7D8F5]' : 'text-[#1F5D80]'
          }`}
        >
          {initialAsciiText}
        </pre>
      </div>

      {/* Text Readability Veil: subtle dark/light protection preserving sharp WCAG AA text contrast */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: isNightMode
            ? 'radial-gradient(ellipse 76% 62% at 50% 42%, rgba(20, 20, 20, 0.30) 0%, rgba(20, 20, 20, 0.12) 66%, transparent 100%)'
            : 'radial-gradient(ellipse 76% 62% at 50% 42%, rgba(244, 247, 249, 0.32) 0%, rgba(244, 247, 249, 0.12) 66%, transparent 100%)',
        }}
      />
    </div>
  );
}
