import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

gsap.registerPlugin(useGSAP);

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-cursor="interactive"]';

/**
 * Circular fluid cursor follower powered by GPU-composited GSAP quickTo.
 * Adapts subtly to interactive hover targets and pointer velocity, and stays
 * disabled on touch devices or when prefers-reduced-motion is active.
 */
export function FluidCursor() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        '(pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const rootEl = rootRef.current;
          const dotEl = dotRef.current;
          const haloEl = haloRef.current;
          if (!rootEl || !dotEl || !haloEl) {
            return;
          }

          const initialX = window.innerWidth * 0.5;
          const initialY = window.innerHeight * 0.5;
          gsap.set([dotEl, haloEl], {
            x: initialX,
            y: initialY,
            xPercent: -50,
            yPercent: -50,
          });
          gsap.set(rootEl, { autoAlpha: 0 });

          const setDotX = gsap.quickTo(dotEl, 'x', {
            duration: 0.16,
            ease: 'power3.out',
          });
          const setDotY = gsap.quickTo(dotEl, 'y', {
            duration: 0.16,
            ease: 'power3.out',
          });
          const setHaloX = gsap.quickTo(haloEl, 'x', {
            duration: 0.42,
            ease: 'power3.out',
          });
          const setHaloY = gsap.quickTo(haloEl, 'y', {
            duration: 0.42,
            ease: 'power3.out',
          });

          let isVisible = false;
          let isHoveringInteractive = false;
          let lastX = initialX;
          let lastY = initialY;
          let settleTimer: number | null = null;

          const clearSettleTimer = () => {
            if (settleTimer !== null) {
              window.clearTimeout(settleTimer);
              settleTimer = null;
            }
          };

          const handlePointerMove = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') {
              return;
            }

            if (!isVisible) {
              isVisible = true;
              gsap.to(rootEl, {
                autoAlpha: 1,
                duration: 0.25,
                ease: 'power2.out',
                overwrite: 'auto',
              });
            }

            const { clientX, clientY } = event;
            setDotX(clientX);
            setDotY(clientY);
            setHaloX(clientX);
            setHaloY(clientY);

            // Subtle liquid velocity stretch only while resting outside interactive scale
            if (!isHoveringInteractive) {
              const dx = clientX - lastX;
              const dy = clientY - lastY;
              const speed = Math.min(Math.hypot(dx, dy), 48);
              if (speed > 4) {
                const angle = Math.atan2(dy, dx) * (180 / Math.PI);
                const stretch = 1 + speed * 0.008;
                const squash = 1 / Math.sqrt(stretch);
                gsap.to(dotEl, {
                  rotation: angle,
                  scaleX: stretch,
                  scaleY: squash,
                  duration: 0.12,
                  ease: 'power2.out',
                  overwrite: 'auto',
                });

                clearSettleTimer();
                settleTimer = window.setTimeout(() => {
                  gsap.to(dotEl, {
                    rotation: 0,
                    scaleX: 1,
                    scaleY: 1,
                    duration: 0.35,
                    ease: 'elastic.out(1, 0.5)',
                    overwrite: 'auto',
                  });
                }, 70);
              }
            }

            lastX = clientX;
            lastY = clientY;
          };

          const handlePointerOver = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') {
              return;
            }
            const target = event.target;
            if (!(target instanceof Element)) {
              return;
            }
            const interactive = target.closest(INTERACTIVE_SELECTOR);
            if (interactive && !isHoveringInteractive) {
              isHoveringInteractive = true;
              clearSettleTimer();
              gsap.to(dotEl, {
                scaleX: 1.55,
                scaleY: 1.55,
                rotation: 0,
                duration: 0.25,
                ease: 'power3.out',
                overwrite: 'auto',
              });
              gsap.to(haloEl, {
                scale: 1.45,
                opacity: 0.9,
                duration: 0.32,
                ease: 'power3.out',
                overwrite: 'auto',
              });
            }
          };

          const handlePointerOut = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') {
              return;
            }
            const related = event.relatedTarget;
            if (
              related instanceof Element &&
              related.closest(INTERACTIVE_SELECTOR)
            ) {
              return;
            }
            if (isHoveringInteractive) {
              isHoveringInteractive = false;
              gsap.to(dotEl, {
                scaleX: 1,
                scaleY: 1,
                duration: 0.28,
                ease: 'power3.out',
                overwrite: 'auto',
              });
              gsap.to(haloEl, {
                scale: 1,
                opacity: 0.45,
                duration: 0.32,
                ease: 'power3.out',
                overwrite: 'auto',
              });
            }
          };

          const handlePointerDown = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') {
              return;
            }
            gsap.to(dotEl, {
              scaleX: 0.78,
              scaleY: 0.78,
              duration: 0.14,
              ease: 'power2.out',
              overwrite: 'auto',
            });
            gsap.to(haloEl, {
              scale: 0.78,
              duration: 0.14,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          };

          const handlePointerUp = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') {
              return;
            }
            gsap.to(dotEl, {
              scaleX: isHoveringInteractive ? 1.55 : 1,
              scaleY: isHoveringInteractive ? 1.55 : 1,
              duration: 0.26,
              ease: 'back.out(1.7)',
              overwrite: 'auto',
            });
            gsap.to(haloEl, {
              scale: isHoveringInteractive ? 1.45 : 1,
              duration: 0.3,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          };

          const handleMouseLeave = () => {
            isVisible = false;
            gsap.to(rootEl, {
              autoAlpha: 0,
              duration: 0.22,
              overwrite: 'auto',
            });
          };

          window.addEventListener('pointermove', handlePointerMove, {
            passive: true,
          });
          document.addEventListener('pointerover', handlePointerOver, {
            passive: true,
          });
          document.addEventListener('pointerout', handlePointerOut, {
            passive: true,
          });
          window.addEventListener('pointerdown', handlePointerDown, {
            passive: true,
          });
          window.addEventListener('pointerup', handlePointerUp, {
            passive: true,
          });
          document.documentElement.addEventListener(
            'mouseleave',
            handleMouseLeave,
          );

          return () => {
            clearSettleTimer();
            window.removeEventListener('pointermove', handlePointerMove);
            document.removeEventListener('pointerover', handlePointerOver);
            document.removeEventListener('pointerout', handlePointerOut);
            window.removeEventListener('pointerdown', handlePointerDown);
            window.removeEventListener('pointerup', handlePointerUp);
            document.documentElement.removeEventListener(
              'mouseleave',
              handleMouseLeave,
            );
          };
        },
      );
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      data-testid="fluid-cursor"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] opacity-0 mix-blend-difference"
    >
      <div
        ref={haloRef}
        className="absolute top-0 left-0 h-8 w-8 rounded-full border border-[#F5F5F5]/45 opacity-45 will-change-transform"
      />
      <div
        ref={dotRef}
        data-testid="fluid-cursor-dot"
        className="absolute top-0 left-0 h-3.5 w-3.5 rounded-full bg-[#F5F5F5] shadow-[0_0_12px_rgba(245,245,245,0.45)] will-change-transform"
      />
    </div>
  );
}
