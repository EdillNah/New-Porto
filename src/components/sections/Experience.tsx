import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { EXPERIENCES } from '../../data/experience';
import { useTheme } from '../../hooks/useTheme';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STACK_LIP_PX = 14;
const TOTAL_CARDS = EXPERIENCES.length;

function formatStep(step: number): string {
  return String(step).padStart(2, '0');
}

/**
 * Editorial Pinned Stacking Cards for `04 / Experience & Activities`.
 * Pins inside a 100svh stage via GSAP ScrollTrigger + gsap.matchMedia(), keeping Card 01
 * visible on entry while Cards 02-04 glide smoothly up and stack with subtle depth scaling.
 * Automatically falls back to a calm vertical stack on short viewports or reduced motion.
 */
export function Experience() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const { isNightMode } = useTheme();

  useGSAP(
    () => {
      const stageEl = pinStageRef.current;
      const deckEl = deckRef.current;
      if (!stageEl || !deckEl) {
        return;
      }

      const mm = gsap.matchMedia();

      // Enable scroll-driven pin + stacking deck when viewport height fits cleanly & motion is allowed
      mm.add(
        '(min-height: 600px) and (prefers-reduced-motion: no-preference)',
        () => {
          const cards = cardRefs.current.filter(
            (el): el is HTMLElement => el !== null,
          );
          const bars = barRefs.current.filter(
            (el): el is HTMLSpanElement => el !== null,
          );
          if (cards.length !== TOTAL_CARDS) {
            return;
          }

          const updateProgressUi = (progress: number) => {
            const clamped = Math.max(0, Math.min(1, progress));
            const activeIndex = Math.min(
              TOTAL_CARDS - 1,
              Math.floor(clamped * TOTAL_CARDS - 0.001) + (clamped >= 0.02 ? 0 : 0),
            );
            const activeStep =
              clamped < 0.16
                ? 1
                : clamped < 0.48
                  ? 2
                  : clamped < 0.80
                    ? 3
                    : 4;

            if (counterRef.current) {
              counterRef.current.textContent = `${formatStep(activeStep)} / ${formatStep(TOTAL_CARDS)}`;
            }

            bars.forEach((bar, idx) => {
              const segStart = idx === 0 ? 0 : (idx - 0.35) / TOTAL_CARDS;
              const segEnd = idx === 0 ? 0.06 : idx / (TOTAL_CARDS - 0.65);
              const fill =
                idx === 0
                  ? 1
                  : Math.max(
                      0,
                      Math.min(1, (clamped - segStart) / Math.max(segEnd - segStart, 0.01)),
                    );
              bar.style.transform = `scaleX(${fill.toFixed(3)})`;
              bar.dataset.active = idx === activeIndex ? 'true' : 'false';
            });
          };

          // Initial deck placement: Card 01 at rest, Cards 02-04 parked below viewport mask
          gsap.set(cards, {
            clearProps: 'transform,opacity,position,top,left,right,zIndex',
          });

          const setStackedLayout = () => {
            const travelDistance = Math.max(deckEl.offsetHeight + 120, 480);
            cards.forEach((card, idx) => {
              card.style.position = 'absolute';
              card.style.left = '0';
              card.style.right = '0';
              card.style.top = `${idx * STACK_LIP_PX}px`;
              card.style.zIndex = String(idx + 1);
              if (idx === 0) {
                gsap.set(card, {
                  y: 0,
                  scale: 1,
                  opacity: 1,
                  transformOrigin: 'center top',
                });
              } else {
                gsap.set(card, {
                  y: travelDistance,
                  scale: 1,
                  opacity: 1,
                  transformOrigin: 'center top',
                });
              }
            });
          };

          setStackedLayout();
          updateProgressUi(0);

          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: stageEl,
              start: 'top top',
              end: () => `+=${Math.round(window.innerHeight * 2.4)}`,
              pin: true,
              scrub: 0.75,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefreshInit: setStackedLayout,
              onUpdate: (self) => {
                updateProgressUi(self.progress);
              },
            },
          });

          // Brief calm entry dwell on Card 01
          tl.to({}, { duration: 0.14 });

          // Sequentially slide Cards 02, 03, and 04 up while gently scaling/dimming buried cards
          for (let i = 1; i < TOTAL_CARDS; i += 1) {
            const incoming = cards[i];
            if (!incoming) {
              continue;
            }
            const label = `card-${i}`;
            tl.addLabel(label);
            tl.to(
              incoming,
              {
                y: 0,
                duration: 0.9,
                ease: 'power2.inOut',
              },
              label,
            );

            for (let j = 0; j < i; j += 1) {
              const buried = cards[j];
              if (!buried) {
                continue;
              }
              const depth = i - j;
              const targetScale = Math.max(0.89, 1 - depth * 0.036);
              const targetOpacity = Math.max(0.56, 1 - depth * 0.14);
              tl.to(
                buried,
                {
                  scale: targetScale,
                  opacity: targetOpacity,
                  duration: 0.9,
                  ease: 'power2.inOut',
                },
                label,
              );
            }

            // Small reading pause after each card seats cleanly at the top of the stack
            tl.to({}, { duration: i === TOTAL_CARDS - 1 ? 0.22 : 0.16 });
          }

          const rafId = window.requestAnimationFrame(() => {
            ScrollTrigger.refresh();
          });

          return () => {
            window.cancelAnimationFrame(rafId);
            cards.forEach((card) => {
              card.style.position = '';
              card.style.left = '';
              card.style.right = '';
              card.style.top = '';
              card.style.zIndex = '';
              gsap.set(card, { clearProps: 'transform,opacity,transformOrigin' });
            });
          };
        },
      );

      // Clean non-pinned vertical fallback on short screens or prefers-reduced-motion
      mm.add(
        '(max-height: 599px), (prefers-reduced-motion: reduce)',
        () => {
          const cards = cardRefs.current.filter(
            (el): el is HTMLElement => el !== null,
          );
          const bars = barRefs.current.filter(
            (el): el is HTMLSpanElement => el !== null,
          );
          cards.forEach((card) => {
            card.style.position = 'relative';
            card.style.top = '';
            card.style.left = '';
            card.style.right = '';
            card.style.zIndex = '';
            gsap.set(card, { clearProps: 'transform,opacity' });
          });
          bars.forEach((bar) => {
            bar.style.transform = 'scaleX(1)';
          });
          if (counterRef.current) {
            counterRef.current.textContent = `${formatStep(TOTAL_CARDS)} / ${formatStep(TOTAL_CARDS)}`;
          }
        },
      );
    },
    { scope: sectionRef },
  );

  const cardSurfaceClass = isNightMode
    ? 'border-white/14 bg-[#191919] shadow-[0_-8px_22px_-14px_rgba(0,0,0,0.65)]'
    : 'border-slate-900/10 bg-[#FFFFFF] shadow-[0_-6px_18px_-12px_rgba(17,26,34,0.16)]';

  const cardTopLineClass = isNightMode
    ? 'from-[#3b7799]/95 via-[#8fd7fb]/65 to-transparent'
    : 'from-[#1b6d96]/75 via-[#48b1ea]/50 to-transparent';

  return (
    <section
      ref={sectionRef}
      id="experience"
      aria-labelledby="experience-heading"
      className="relative border-t border-hairline bg-transparent"
    >
      <div
        ref={pinStageRef}
        data-testid="experience-pin-stage"
        className="flex min-h-svh flex-col justify-center overflow-hidden pt-20 pb-8 sm:pt-20 sm:pb-10 lg:pt-20 lg:pb-8"
      >
        <div className="mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-16">
          {/* Compact header sized so header + full card stack fit comfortably within 100svh */}
          <div className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-ink-secondary">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#3b7799]"
                  />
                  <span>04 / EXPERIENCE &amp; ACTIVITIES</span>
                </span>
                <h2
                  id="experience-heading"
                  className="mt-2 font-section text-[2.75rem] font-bold leading-[0.94] tracking-[-0.02em] uppercase text-ink-primary sm:text-5xl lg:text-[3.5rem]"
                >
                  Academic, Org &amp; Community Track.
                </h2>
              </div>

              {/* Real-time Scroll Progress Indicator */}
              <div
                aria-label="Experience card progress"
                className="flex shrink-0 flex-col items-start gap-2 sm:items-end"
              >
                <div className="inline-flex items-center gap-2.5 font-mono text-xs tracking-widest text-ink-primary">
                  <span
                    ref={counterRef}
                    data-testid="experience-progress-counter"
                  >
                    01 / 0{TOTAL_CARDS}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {EXPERIENCES.map((item, idx) => (
                    <span
                      key={item.id}
                      aria-hidden="true"
                      className={`relative h-1 w-9 overflow-hidden rounded-full ${
                        isNightMode ? 'bg-white/12' : 'bg-hairline'
                      }`}
                    >
                      <span
                        ref={(el) => {
                          barRefs.current[idx] = el;
                        }}
                        className="block h-full w-full origin-left bg-[#3b7799] transition-colors"
                        style={{
                          transform: idx === 0 ? 'scaleX(1)' : 'scaleX(0)',
                        }}
                      />
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative h-px w-full bg-hairline">
              <div className="h-px w-full bg-gradient-to-r from-[#8fd7fb]/80 via-[#3b7799]/50 to-transparent" />
            </div>
          </div>

          {/* Card Stack Deck: clipPath allows soft top/side shadows to fade cleanly without rectangular overflow seams */}
          <div
            ref={deckRef}
            data-testid="experience-card-deck"
            className="relative mt-4 flex flex-col gap-5 pb-1 pt-0.5 sm:mt-6 [@media(min-height:600px)_and_(prefers-reduced-motion:no-preference)]:block [@media(min-height:600px)_and_(prefers-reduced-motion:no-preference)]:h-[520px] [@media(min-height:600px)_and_(prefers-reduced-motion:no-preference)]:sm:h-[445px] [@media(min-height:600px)_and_(prefers-reduced-motion:no-preference)]:lg:h-[438px]"
            style={{ clipPath: 'inset(-28px -32px 0px -32px)' }}
          >
            {EXPERIENCES.map((item, idx) => (
              <article
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                data-testid={`experience-card-${item.indexLabel}`}
                data-card-index={idx}
                className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 sm:rounded-3xl sm:p-7 lg:p-8 [@media(min-height:600px)_and_(prefers-reduced-motion:no-preference)]:h-[468px] [@media(min-height:600px)_and_(prefers-reduced-motion:no-preference)]:sm:h-[395px] [@media(min-height:600px)_and_(prefers-reduced-motion:no-preference)]:lg:h-[388px] ${cardSurfaceClass}`}
              >
                {/* Thin editorial top accent edge */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r ${cardTopLineClass}`}
                />

                {/* Top row: Category pill, Period, and monumental card index */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3b7799]/70 bg-[#3b7799]/15 px-3 py-1 font-mono text-[11px] tracking-wider uppercase text-accent-ui">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-accent-ui"
                      />
                      <span>{item.category}</span>
                    </span>
                    <span className="font-mono text-xs text-ink-secondary">
                      {item.period}
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`select-none font-display text-3xl font-bold leading-none tracking-[-0.04em] sm:text-4xl lg:text-5xl ${
                      isNightMode ? 'text-white/14' : 'text-ink-primary/14'
                    }`}
                  >
                    {item.indexLabel}
                  </span>
                </div>

                {/* Middle content: Title, Role, and clean scannable description */}
                <div className="my-4 space-y-2.5 lg:my-3">
                  <div>
                    <h3 className="font-display text-lg font-[700] leading-tight text-ink-primary sm:text-2xl lg:text-[1.52rem]">
                      {item.title}
                    </h3>
                    <p className="mt-1 font-sans text-xs font-semibold tracking-wide text-accent-ui sm:text-sm">
                      {item.role}
                    </p>
                  </div>

                  <p className="max-w-3xl font-sans text-xs leading-relaxed text-ink-secondary sm:text-sm lg:text-[0.95rem]">
                    {item.summary}
                  </p>
                </div>

                {/* Bottom row: Pill tags & optional anchor link to #works */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] sm:px-3 sm:py-1 sm:text-[11px] ${
                          isNightMode
                            ? 'border-white/10 bg-[#141414] text-ink-secondary'
                            : 'border-hairline bg-surface/60 text-ink-secondary'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {item.actionHref && item.actionLabel ? (
                    <a
                      href={item.actionHref}
                      className="group inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#3b7799]/75 bg-[#3b7799]/18 px-3.5 py-1.5 font-mono text-[11px] font-medium text-ink-primary transition-colors duration-200 hover:border-accent-ui hover:bg-[#3b7799]/32 hover:text-accent-ui focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui"
                    >
                      <span>{item.actionLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-accent-ui transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
