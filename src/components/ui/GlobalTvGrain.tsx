import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useTheme } from '../../hooks/useTheme';

gsap.registerPlugin(useGSAP);

const TV_NOISE_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cfilter id='tv'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.35' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='2.4' intercept='-0.7'/%3E%3CfeFuncG type='linear' slope='2.4' intercept='-0.7'/%3E%3CfeFuncB type='linear' slope='2.4' intercept='-0.7'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23tv)'/%3E%3C/svg%3E\")";

/**
 * Full-page GPU-composited analog TV grain overlay matching Hero's shader texture.
 * Halts frame stepping automatically when prefers-reduced-motion is enabled.
 */
export function GlobalTvGrain() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const { isNightMode } = useTheme();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!layerRef.current) {
          return;
        }

        gsap
          .timeline({ repeat: -1 })
          .to(layerRef.current, { xPercent: -6, yPercent: -4, duration: 0.075, ease: 'steps(1)' })
          .to(layerRef.current, { xPercent: 4, yPercent: -8, duration: 0.075, ease: 'steps(1)' })
          .to(layerRef.current, { xPercent: -3, yPercent: 5, duration: 0.075, ease: 'steps(1)' })
          .to(layerRef.current, { xPercent: 7, yPercent: 2, duration: 0.075, ease: 'steps(1)' })
          .to(layerRef.current, { xPercent: -8, yPercent: -2, duration: 0.075, ease: 'steps(1)' })
          .to(layerRef.current, { xPercent: 2, yPercent: 6, duration: 0.075, ease: 'steps(1)' });
      });
    },
    { scope: wrapperRef },
  );

  return (
    <div
      ref={wrapperRef}
      data-testid="global-tv-grain"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-canvas transition-colors duration-300"
    >
      <div
        ref={layerRef}
        className={`absolute -inset-[25%] h-[150%] w-[150%] will-change-transform mix-blend-overlay ${
          isNightMode ? 'opacity-[0.26]' : 'opacity-[0.16]'
        }`}
        style={{
          backgroundImage: TV_NOISE_SVG,
          backgroundRepeat: 'repeat',
          backgroundSize: '180px 180px',
        }}
      />
    </div>
  );
}
