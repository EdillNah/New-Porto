import { useId, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { SITE_CONFIG } from '../../data/site';
import { useTheme } from '../../hooks/useTheme';
import { CircularBadge } from '../ui/CircularBadge';
import { FooterAtmosphere } from '../ui/FooterAtmosphere';
import { HeroInteractivePortrait } from '../ui/HeroInteractivePortrait';
import { InteractiveLink } from '../ui/InteractiveLink';
import { SocialIcon } from '../ui/SocialIcons';

gsap.registerPlugin(useGSAP, ScrambleTextPlugin, ScrollTrigger);

/**
 * Asymmetric 2-column Dark/Light Editorial Hero section with left-aligned typography/socials
 * and a transparent floating silhouette visual on the right.
 */
export function Hero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const firstNameRef = useRef<HTMLSpanElement | null>(null);
  const highlighterRef = useRef<HTMLSpanElement | null>(null);
  const subnameRef = useRef<HTMLSpanElement | null>(null);
  const markerGradId = useId();
  const { isNightMode } = useTheme();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const introTl = gsap.timeline();

        if (firstNameRef.current && highlighterRef.current) {
          gsap.set(highlighterRef.current, {
            clipPath: 'inset(0 100% 0 0)',
            scaleX: 0.92,
            transformOrigin: 'left center',
          });
          gsap.set(firstNameRef.current, { clipPath: 'inset(0 100% 0 0)' });

          introTl
            .to(highlighterRef.current, {
              clipPath: 'inset(0 0% 0 0)',
              scaleX: 1,
              duration: 0.78,
              delay: 0.2,
              ease: 'expo.out',
            })
            .to(
              firstNameRef.current,
              {
                clipPath: 'inset(0 0% 0 0)',
                duration: 0.62,
                ease: 'expo.out',
              },
              '<0.14',
            );

          // Replay stabilo wipe cleanly whenever scrolling back up to Hero
          ScrollTrigger.create({
            trigger: heroRef.current,
            start: 'top 60%',
            onEnterBack: () => {
              if (!highlighterRef.current) {
                return;
              }
              gsap.fromTo(
                highlighterRef.current,
                {
                  clipPath: 'inset(0 100% 0 0)',
                  scaleX: 0.92,
                  transformOrigin: 'left center',
                },
                {
                  clipPath: 'inset(0 0% 0 0)',
                  scaleX: 1,
                  duration: 0.72,
                  ease: 'expo.out',
                  overwrite: 'auto',
                },
              );
            },
          });
        }

        if (subnameRef.current) {
          gsap.set(subnameRef.current, { autoAlpha: 0 });
          introTl
            .set(subnameRef.current, { autoAlpha: 1 }, '>-0.04')
            .to(
              subnameRef.current,
              {
                duration: 0.85,
                scrambleText: {
                  text: SITE_CONFIG.owner.heroLastName,
                  chars: '!#$%&*+=?/~0123579abdfgkmnpqrtvwxz',
                  revealDelay: 0.14,
                  speed: 0.6,
                  tweenLength: false,
                },
                ease: 'none',
              },
              '<',
            );
        }

        introTl.from(
          '.hero-reveal',
          {
            y: 18,
            autoAlpha: 0,
            duration: 0.7,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
          },
          '-=0.45',
        );

        gsap.to('.hero-scroll-cue', {
          y: 4,
          duration: 1.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        gsap.to('.hero-canvas-fade', {
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });

        gsap.to('.hero-parallax', {
          y: -24,
          autoAlpha: 0.15,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });

        gsap.to('.hero-scroll-footer', {
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: '75% top',
            scrub: 0.6,
          },
        });
      });
    },
    { scope: heroRef },
  );

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Hero Introduction"
      className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-transparent text-ink-primary"
    >
      <div
        className="hero-canvas-fade pointer-events-none absolute inset-0 z-0"
      >
        <FooterAtmosphere containerRef={heroRef} variant="hero" />

        {/* Left-side readability scrim without opaque bottom band so Hero grain dissolves into GlobalTvGrain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: isNightMode
              ? 'linear-gradient(90deg, rgba(20, 20, 20, 0.54) 0%, rgba(20, 20, 20, 0.36) 42%, rgba(20, 20, 20, 0.10) 74%, transparent 100%)'
              : 'linear-gradient(90deg, rgba(244, 247, 249, 0.56) 0%, rgba(244, 247, 249, 0.36) 44%, rgba(244, 247, 249, 0.10) 76%, transparent 100%)',
          }}
        />
      </div>

      {/* Top spacer for fixed Navbar */}
      <div aria-hidden="true" className="h-16 shrink-0" />

      {/* Split 2-column editorial layout */}
      <div className="hero-parallax relative z-10 mx-auto w-full max-w-7xl px-6 py-8 sm:px-10 lg:px-16">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Kolom Kiri: Nama 2 baris, Statement, CTA & Socials */}
          <div className="relative z-10 text-left lg:col-span-6">
            <h1 data-testid="hero-heading" className="text-ink-primary">
              <span className="relative inline-block px-3 py-1 align-bottom sm:px-4">
                <span
                  ref={highlighterRef}
                  data-testid="hero-highlighter"
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-1.5 bottom-[2%] top-[10%] z-0 -rotate-[1.2deg] sm:-inset-x-2"
                >
                  <svg
                    viewBox="0 0 240 88"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id={markerGradId}
                        x1="0%"
                        y1="25%"
                        x2="100%"
                        y2="75%"
                      >
                        <stop
                          offset="0%"
                          stopColor={isNightMode ? '#0b5377' : '#8fd7fb'}
                        />
                        <stop
                          offset="55%"
                          stopColor={isNightMode ? '#1b6d96' : '#76c5ef'}
                        />
                        <stop
                          offset="100%"
                          stopColor={isNightMode ? '#125a7e' : '#b4e4fc'}
                        />
                      </linearGradient>
                    </defs>
                    {/* Organic chisel-tip stabilo swipe */}
                    <path
                      d="M 14 11 Q 124 5 236 10 L 223 79 Q 116 84 3 80 Z"
                      fill={`url(#${markerGradId})`}
                      fillOpacity={isNightMode ? 0.92 : 0.88}
                    />
                    {/* Secondary ink streak pass for authentic felt-tip texture */}
                    <path
                      d="M 19 19 Q 128 15 230 18 L 221 71 Q 118 75 9 72 Z"
                      fill={isNightMode ? '#217ca8' : '#5eb9ea'}
                      fillOpacity={isNightMode ? 0.34 : 0.28}
                    />
                  </svg>
                </span>
                <span
                  ref={firstNameRef}
                  className="relative z-10 block font-hero text-[4.1rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink-primary sm:text-[5.25rem] lg:text-[6.2rem]"
                >
                  {SITE_CONFIG.owner.heroFirstName}
                </span>
              </span>
              <span
                ref={subnameRef}
                data-testid="hero-subname"
                className="mt-3 block w-max max-w-full font-hero text-[2.2rem] font-extrabold italic leading-[1.06] tracking-[-0.025em] whitespace-nowrap text-ink-primary sm:mt-4 sm:text-[3.1rem] lg:text-[3.6rem]"
              >
                {SITE_CONFIG.owner.heroLastName}
              </span>
            </h1>

            <p className="hero-reveal mt-5 max-w-xl font-sans text-sm leading-relaxed text-ink-primary/85 sm:text-base">
              {SITE_CONFIG.owner.tagline}
            </p>

            <div className="hero-reveal mt-8 flex flex-wrap items-center gap-4">
              <InteractiveLink href="#works" variant="primary">
                Selected Works
              </InteractiveLink>

              <InteractiveLink
                href="#about"
                variant="secondary"
                showArrow={false}
              >
                About &amp; Capabilities
              </InteractiveLink>
            </div>

            {/* CONNECT social links row */}
            <div className="hero-reveal mt-8 flex flex-wrap items-center gap-4">
              <span className="font-mono text-[11px] tracking-[0.22em] text-ink-secondary">
                CONNECT
              </span>
              <div className="flex items-center gap-2.5">
                {SITE_CONFIG.socials.map((social) => {
                  const isExternal = !social.isPlaceholder;

                  return (
                    <a
                      key={social.id}
                      href={social.href}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      aria-label={
                        social.isPlaceholder
                          ? `${social.label} (link not set yet)`
                          : social.label
                      }
                      title={
                        social.isPlaceholder ? social.value : social.label
                      }
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glass-pill-border)] bg-[var(--glass-pill-bg)] text-ink-secondary shadow-[inset_0_1px_0_var(--glass-inset)] backdrop-blur-md transition-all duration-300 hover:border-accent hover:bg-accent/25 hover:text-accent-ui focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui"
                    >
                      <SocialIcon id={social.id} />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Interactive Dual-Layer Portrait + CircularBadge */}
          <div className="hero-reveal relative flex items-center justify-center lg:col-span-6 lg:justify-end">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full blur-3xl"
              style={{
                backgroundImage: isNightMode
                  ? 'radial-gradient(circle, rgba(118, 197, 239, 0.22) 0%, rgba(59, 119, 153, 0.14) 45%, transparent 72%)'
                  : 'radial-gradient(circle, rgba(59, 119, 153, 0.20) 0%, rgba(118, 197, 239, 0.14) 48%, transparent 72%)',
              }}
            />

            <div className="relative mx-auto w-full lg:-my-6 lg:mr-4 lg:ml-auto">
              <HeroInteractivePortrait
                realSrc={SITE_CONFIG.heroVisual.src}
                silhouetteSrc={SITE_CONFIG.heroVisual.silhouetteSrc}
                alt={SITE_CONFIG.heroVisual.alt}
                silhouetteAlt={SITE_CONFIG.heroVisual.silhouetteAlt}
                width={SITE_CONFIG.heroVisual.width}
                height={SITE_CONFIG.heroVisual.height}
                isNightMode={isNightMode}
              />
            </div>

            <CircularBadge className="hidden sm:inline-flex sm:absolute sm:right-2 sm:bottom-2 h-22 w-22 lg:right-0 lg:bottom-4 lg:h-24 lg:w-24" />
          </div>
        </div>
      </div>

      {/* Bottom scroll indicator */}
      <div className="hero-scroll-footer relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 pb-8 sm:px-10 md:pb-10 lg:px-16">
        <a
          href="#about"
          className="hero-reveal group inline-flex min-h-11 items-center gap-3 font-mono text-[11px] tracking-widest text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ui"
        >
          <span className="hero-scroll-cue inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-pill-border)] bg-[var(--glass-pill-bg)] shadow-[inset_0_1px_0_var(--glass-inset)] backdrop-blur-md transition-colors group-hover:border-accent-ui">
            <ArrowDown className="h-3.5 w-3.5 text-accent-ui transition-colors group-hover:text-ink-primary" />
          </span>
          <span>Scroll to explore</span>
        </a>
      </div>
    </section>
  );
}
