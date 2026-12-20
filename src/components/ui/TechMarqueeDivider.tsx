import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { TECH_MARQUEE_ITEMS } from '../../data/stack';
import { TechMarqueeIcon } from './TechMarqueeIcons';

gsap.registerPlugin(useGSAP);

/**
 * Single-row kinetic tech icon marquee positioned between Selected Works and Tech Stack.
 * Slows smoothly on cursor hover and halts automatically under prefers-reduced-motion.
 */
export function TechMarqueeDivider() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!trackRef.current) {
          return;
        }

        const tween = gsap.fromTo(
          trackRef.current,
          { xPercent: 0 },
          {
            xPercent: -50,
            duration: 34,
            repeat: -1,
            ease: 'none',
          },
        );

        const containerEl = containerRef.current;
        if (!containerEl) {
          return;
        }

        const setMarqueeScale = (targetScale: number) => {
          gsap.to(tween, {
            timeScale: targetScale,
            duration: 0.45,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        };

        const handleMouseEnter = () => setMarqueeScale(0.22);
        const handleMouseLeave = () => setMarqueeScale(1);

        containerEl.addEventListener('mouseenter', handleMouseEnter);
        containerEl.addEventListener('mouseleave', handleMouseLeave);

        return () => {
          containerEl.removeEventListener('mouseenter', handleMouseEnter);
          containerEl.removeEventListener('mouseleave', handleMouseLeave);
        };
      });
    },
    { scope: containerRef },
  );

  return (
    <nav
      ref={containerRef}
      data-testid="tech-marquee"
      aria-label="Technology official websites"
      className="relative overflow-hidden border-t border-hairline bg-transparent py-3 sm:py-4"
    >
      <div
        className="relative z-10"
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
        }}
      >
        <div
          ref={trackRef}
          className="flex w-max items-center will-change-transform"
        >
          {[0, 1].map((copyIdx) => {
            const isDuplicate = copyIdx === 1;

            return (
              <div
                key={copyIdx}
                aria-hidden={isDuplicate ? true : undefined}
                className="flex shrink-0 items-center gap-7 pr-7 sm:gap-11 sm:pr-11"
              >
                {TECH_MARQUEE_ITEMS.map((item) => (
                  <a
                    key={`${copyIdx}-${item.id}`}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isDuplicate ? -1 : undefined}
                    data-tech-id={item.id}
                    aria-label={
                      isDuplicate ? undefined : `${item.label} official website`
                    }
                    title={`${item.label} (${item.url})`}
                    className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg px-1.5 text-ink-secondary/85 transition-all duration-200 hover:scale-110 hover:text-accent-ui focus-visible:text-accent-ui focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui"
                  >
                    <TechMarqueeIcon id={item.id} />
                  </a>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
