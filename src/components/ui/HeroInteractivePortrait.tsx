import { useCallback, useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

gsap.registerPlugin(useGSAP);

export interface HeroInteractivePortraitProps {
  readonly realSrc: string;
  readonly silhouetteSrc: string;
  readonly alt: string;
  readonly silhouetteAlt: string;
  readonly width: number;
  readonly height: number;
  readonly isNightMode: boolean;
  readonly className?: string;
}

const BOTTOM_FADE_MASK =
  'linear-gradient(to bottom, black 72%, transparent 99%)';

/**
 * Interactive dual-layer Hero portrait:
 * - Default state displays the cool-graded photographic batik cutout aligned 1:1 with the artwork.
 * - Desktop fine pointers reveal the vibrant illustrated batik layer + blue rim glow inside a smooth gsap.quickTo spotlight mask.
 * - Touch devices and keyboard activation toggle smoothly between photo and illustration.
 */
export function HeroInteractivePortrait({
  realSrc,
  silhouetteSrc,
  alt,
  silhouetteAlt,
  width,
  height,
  isNightMode,
  className = '',
}: HeroInteractivePortraitProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const revealLayerRef = useRef<HTMLDivElement | null>(null);

  const [isToggled, setIsToggled] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isReducedHovered, setIsReducedHovered] = useState(false);

  const quickRef = useRef<{
    x: gsap.QuickToFunc;
    y: gsap.QuickToFunc;
    r: gsap.QuickToFunc;
    tiltX: gsap.QuickToFunc;
    tiltY: gsap.QuickToFunc;
    moveX: gsap.QuickToFunc;
    moveY: gsap.QuickToFunc;
    scaleX: gsap.QuickToFunc;
    scaleY: gsap.QuickToFunc;
    proxy: { x: number; y: number; r: number };
    isFinePointer: boolean;
  } | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useGSAP(
    () => {
      const revealEl = revealLayerRef.current;
      const triggerEl = triggerRef.current;
      if (!revealEl || !triggerEl) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        '(pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const proxy = { x: 220, y: 260, r: 0 };

          gsap.set(triggerEl, {
            transformPerspective: 950,
            transformOrigin: '50% 48%',
          });

          const applyMask = () => {
            revealEl.style.setProperty('--reveal-x', `${proxy.x.toFixed(1)}px`);
            revealEl.style.setProperty('--reveal-y', `${proxy.y.toFixed(1)}px`);
            revealEl.style.setProperty('--reveal-r', `${proxy.r.toFixed(1)}px`);
          };

          applyMask();

          const quickX = gsap.quickTo(proxy, 'x', {
            duration: 0.28,
            ease: 'power3.out',
            onUpdate: applyMask,
          });
          const quickY = gsap.quickTo(proxy, 'y', {
            duration: 0.28,
            ease: 'power3.out',
            onUpdate: applyMask,
          });
          const quickR = gsap.quickTo(proxy, 'r', {
            duration: 0.42,
            ease: 'power3.out',
            onUpdate: applyMask,
          });

          const tiltX = gsap.quickTo(triggerEl, 'rotationX', {
            duration: 0.45,
            ease: 'power3.out',
          });
          const tiltY = gsap.quickTo(triggerEl, 'rotationY', {
            duration: 0.45,
            ease: 'power3.out',
          });
          const moveX = gsap.quickTo(triggerEl, 'x', {
            duration: 0.45,
            ease: 'power3.out',
          });
          const moveY = gsap.quickTo(triggerEl, 'y', {
            duration: 0.45,
            ease: 'power3.out',
          });
          const scaleX = gsap.quickTo(triggerEl, 'scaleX', {
            duration: 0.45,
            ease: 'power3.out',
          });
          const scaleY = gsap.quickTo(triggerEl, 'scaleY', {
            duration: 0.45,
            ease: 'power3.out',
          });

          quickRef.current = {
            x: quickX,
            y: quickY,
            r: quickR,
            tiltX,
            tiltY,
            moveX,
            moveY,
            scaleX,
            scaleY,
            proxy,
            isFinePointer: true,
          };

          return () => {
            quickRef.current = null;
            gsap.set(triggerEl, {
              clearProps: 'transform,transformPerspective,transformOrigin',
            });
          };
        },
      );
    },
    { scope: containerRef },
  );

  const handlePointerEnter = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (prefersReducedMotion) {
        if (event.pointerType === 'mouse') {
          setIsReducedHovered(true);
        }
        return;
      }

      const tracker = quickRef.current;
      const el = triggerRef.current;
      if (!tracker || !el || event.pointerType !== 'mouse') {
        return;
      }

      const rect = el.getBoundingClientRect();
      const relX = event.clientX - rect.left;
      const relY = event.clientY - rect.top;
      const normX = (relX / Math.max(rect.width, 1) - 0.5) * 2;
      const normY = (relY / Math.max(rect.height, 1) - 0.5) * 2;

      // Jump coordinates to entry point before expanding so the lens opens under the cursor
      tracker.proxy.x = relX;
      tracker.proxy.y = relY;
      revealLayerRef.current?.style.setProperty('--reveal-x', `${relX.toFixed(1)}px`);
      revealLayerRef.current?.style.setProperty('--reveal-y', `${relY.toFixed(1)}px`);
      tracker.r(155);
      tracker.scaleX(1.022);
      tracker.scaleY(1.022);
      tracker.moveX(normX * 10);
      tracker.moveY(normY * 8);
      tracker.tiltY(normX * 5.5);
      tracker.tiltX(-normY * 4.5);
    },
    [prefersReducedMotion],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (prefersReducedMotion || event.pointerType !== 'mouse') {
        return;
      }

      const tracker = quickRef.current;
      const el = triggerRef.current;
      if (!tracker || !el) {
        return;
      }

      const rect = el.getBoundingClientRect();
      const relX = event.clientX - rect.left;
      const relY = event.clientY - rect.top;
      const normX = (relX / Math.max(rect.width, 1) - 0.5) * 2;
      const normY = (relY / Math.max(rect.height, 1) - 0.5) * 2;

      tracker.x(relX);
      tracker.y(relY);
      tracker.moveX(normX * 10);
      tracker.moveY(normY * 8);
      tracker.tiltY(normX * 5.5);
      tracker.tiltX(-normY * 4.5);
    },
    [prefersReducedMotion],
  );

  const handlePointerLeave = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (prefersReducedMotion) {
        if (event.pointerType === 'mouse') {
          setIsReducedHovered(false);
        }
        return;
      }

      const tracker = quickRef.current;
      if (!tracker || event.pointerType !== 'mouse') {
        return;
      }

      tracker.r(0);
      tracker.scaleX(1);
      tracker.scaleY(1);
      tracker.moveX(0);
      tracker.moveY(0);
      tracker.tiltX(0);
      tracker.tiltY(0);
    },
    [prefersReducedMotion],
  );

  const handleToggle = useCallback(() => {
    setIsToggled((prev) => !prev);
  }, []);

  const showFullCrossfade =
    isToggled || (prefersReducedMotion && isReducedHovered);

  const spotMask =
    'radial-gradient(circle var(--reveal-r, 0px) at var(--reveal-x, 50%) var(--reveal-y, 50%), black 0%, black 56%, transparent 100%)';

  return (
    <div
      ref={containerRef}
      data-testid="hero-interactive-portrait"
      className={`relative mx-auto w-full max-w-[300px] sm:max-w-[370px] lg:max-w-[430px] xl:max-w-[465px] ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-pressed={isToggled}
        aria-label={
          isToggled
            ? 'Show original photographic portrait of Aidil Az'
            : 'Reveal illustrated editorial portrait of Aidil Az'
        }
        className="group relative block aspect-[3/4] w-full appearance-none overflow-visible border-0 bg-transparent p-0 text-left will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ui"
      >
        {/* Base Layer: Color-graded real cutout */}
        <img
          src={realSrc}
          alt={alt}
          width={width}
          height={height}
          fetchPriority="high"
          decoding="async"
          draggable={false}
          data-testid="hero-portrait-real"
          className={`pointer-events-none h-full w-full select-none object-contain transition-[filter,opacity] duration-300 ${
            showFullCrossfade ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            filter: isNightMode
              ? 'brightness(0.92) contrast(1.05) saturate(0.84) drop-shadow(0 18px 34px rgba(4, 22, 32, 0.52))'
              : 'brightness(0.98) contrast(1.04) saturate(0.90) drop-shadow(0 14px 28px rgba(31, 93, 128, 0.22))',
            maskImage: BOTTOM_FADE_MASK,
            WebkitMaskImage: BOTTOM_FADE_MASK,
          }}
        />

        {/* Cursor Lens / Crossfade Reveal Layer: Luminous blue backlit silhouette */}
        <div
          ref={revealLayerRef}
          aria-hidden="true"
          data-testid="hero-portrait-reveal"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
            prefersReducedMotion || isToggled
              ? showFullCrossfade
                ? 'opacity-100'
                : 'opacity-0'
              : 'opacity-100'
          }`}
          style={
            prefersReducedMotion || isToggled
              ? undefined
              : {
                  maskImage: spotMask,
                  WebkitMaskImage: spotMask,
                  willChange: 'mask-image, -webkit-mask-image',
                }
          }
        >
          {/* Luminous blue rim aura behind the illustrated hover portrait */}
          <div
            className="absolute -inset-x-[18%] -inset-y-[12%] blur-2xl"
            style={{
              backgroundImage: isNightMode
                ? 'radial-gradient(ellipse 58% 64% at 50% 44%, rgba(118, 197, 239, 0.44) 0%, rgba(72, 177, 234, 0.26) 36%, rgba(21, 126, 183, 0.12) 56%, transparent 72%)'
                : 'radial-gradient(ellipse 58% 64% at 50% 44%, rgba(72, 177, 234, 0.42) 0%, rgba(59, 119, 153, 0.22) 40%, transparent 70%)',
              maskImage: BOTTOM_FADE_MASK,
              WebkitMaskImage: BOTTOM_FADE_MASK,
            }}
          />

          <img
            src={silhouetteSrc}
            alt={silhouetteAlt}
            width={width}
            height={height}
            decoding="async"
            draggable={false}
            data-testid="hero-portrait-silhouette"
            className="relative z-10 h-full w-full select-none object-contain"
            style={{
              filter: isNightMode
                ? 'contrast(1.06) saturate(1.12) drop-shadow(0 0 12px rgba(118, 197, 239, 0.58)) drop-shadow(0 0 28px rgba(72, 177, 234, 0.36))'
                : 'contrast(1.04) saturate(1.08) drop-shadow(0 0 12px rgba(72, 177, 234, 0.52)) drop-shadow(0 0 26px rgba(59, 119, 153, 0.34))',
              maskImage: BOTTOM_FADE_MASK,
              WebkitMaskImage: BOTTOM_FADE_MASK,
            }}
          />
        </div>
      </button>

      {/* Subtle touch hint strictly on mobile/tablet touch viewports */}
      <p
        aria-hidden="true"
        className="pointer-events-none mt-2 text-center font-mono text-[10px] tracking-[0.18em] text-ink-secondary/80 uppercase md:hidden"
      >
        {isToggled ? 'Tap to restore photo' : 'Tap to reveal artwork'}
      </p>
    </div>
  );
}
