import { useId, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

gsap.registerPlugin(useGSAP);

export interface CircularBadgeProps {
  readonly label?: string;
  readonly className?: string;
}

/**
 * Gently rotating SVG circular editorial seal with calibrated glyph spacing
 * and reduced-motion compliance.
 */
export function CircularBadge({
  label = 'COMPUTER ENG \u00A0·\u00A0 DESIGN \u00A0·\u00A0 WEB DEV \u00A0·\u00A0',
  className = '',
}: CircularBadgeProps) {
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<SVGSVGElement | null>(null);
  const pathId = useId();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!ringRef.current) {
          return;
        }

        gsap.to(ringRef.current, {
          rotation: 360,
          duration: 24,
          repeat: -1,
          ease: 'none',
          transformOrigin: '50% 50%',
        });
      });
    },
    { scope: badgeRef },
  );

  return (
    <div
      ref={badgeRef}
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center select-none ${className}`}
    >
      <svg
        ref={ringRef}
        viewBox="0 0 128 128"
        className="h-full w-full text-ink-secondary"
      >
        <defs>
          <path
            id={pathId}
            d="M 64, 64 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <text
          textLength={264}
          lengthAdjust="spacing"
          className="fill-current font-mono text-[7.4px] tracking-[0.12em]"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {label}
          </textPath>
        </text>
      </svg>

      <span className="absolute h-2 w-2 rounded-full bg-accent-ui ring-4 ring-accent/35" />
    </div>
  );
}
