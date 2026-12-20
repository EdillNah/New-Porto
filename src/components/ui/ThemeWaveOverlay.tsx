import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { THEME_WAVE_EVENT, type ThemeWaveDetail } from '../../hooks/useTheme';

gsap.registerPlugin(useGSAP);

/**
 * Expanding circular wave crest overlay radiating from the theme toggle button
 * during Night/Day mode switches. Halts automatically under prefers-reduced-motion.
 */
export function ThemeWaveOverlay() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const onThemeWave = (event: Event) => {
          const ring = ringRef.current;
          if (!ring) {
            return;
          }

          const { x, y, maxRadius, toNight } = (
            event as CustomEvent<ThemeWaveDetail>
          ).detail;
          const diameter = Math.ceil(maxRadius * 2.1);

          ring.style.left = `${x}px`;
          ring.style.top = `${y}px`;
          ring.style.width = `${diameter}px`;
          ring.style.height = `${diameter}px`;
          ring.style.borderColor = toNight
            ? 'rgba(143, 215, 251, 0.72)'
            : 'rgba(27, 109, 150, 0.65)';
          ring.style.boxShadow = toNight
            ? '0 0 42px 8px rgba(118, 197, 239, 0.35), inset 0 0 36px 6px rgba(11, 83, 119, 0.28)'
            : '0 0 42px 8px rgba(72, 177, 234, 0.32), inset 0 0 36px 6px rgba(137, 192, 224, 0.24)';

          gsap.fromTo(
            ring,
            {
              scale: 0.015,
              opacity: 0.9,
              visibility: 'visible',
            },
            {
              scale: 1,
              opacity: 0,
              duration: 0.72,
              ease: 'power2.out',
              overwrite: 'auto',
              onComplete: () => {
                gsap.set(ring, { visibility: 'hidden' });
              },
            },
          );
        };

        window.addEventListener(THEME_WAVE_EVENT, onThemeWave);
        return () => {
          window.removeEventListener(THEME_WAVE_EVENT, onThemeWave);
        };
      });
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[10000] overflow-hidden"
    >
      <div
        ref={ringRef}
        className="invisible absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 will-change-transform"
      />
    </div>
  );
}
