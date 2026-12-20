import { useRef } from 'react';
import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react';
import { SITE_CONFIG } from '../../data/site';
import { useEditorialReveal } from '../../hooks/useEditorialReveal';
import { useTheme } from '../../hooks/useTheme';
import { FooterAtmosphere } from '../ui/FooterAtmosphere';
import { InteractiveLink } from '../ui/InteractiveLink';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Editorial footer & closing CTA featuring a modular CSS/SVG + ASCII FooterAtmosphere
 * bookend (seamless top transition, grainy mesh gradient, light beams, halftone dots,
 * 7 FPS throttled ASCII shimmer, and non-tiling grain) plus "AIDIL DEV" wordmark.
 */
export function Contact() {
  const footerRef = useRef<HTMLElement | null>(null);
  const { isNightMode } = useTheme();

  useEditorialReveal(footerRef);

  const primaryEmail = SITE_CONFIG.contacts.find((item) => item.id === 'email');
  const menuLinks = [
    { id: 'home', label: 'Home', href: '#hero' },
    ...SITE_CONFIG.navigation.filter((item) => item.id !== 'contact'),
  ];

  return (
    <footer
      ref={footerRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden bg-transparent pt-24 md:pt-32"
    >
      <FooterAtmosphere containerRef={footerRef} />

      {/* Main Footer Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        {/* Compact Closing Headline & Primary CTA */}
        <div className="flex flex-col justify-between gap-8 pb-12 lg:flex-row lg:items-end">
          <div data-reveal="heading" className="max-w-4xl space-y-4">
            <span className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-ink-secondary">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-accent"
              />
              <span>05 / CONTACT</span>
            </span>
            <h2
              id="contact-heading"
              className="font-section text-5xl font-bold leading-[0.94] tracking-[-0.02em] uppercase text-ink-primary sm:text-6xl lg:text-[4.5rem]"
            >
              Let&apos;s build something intentional.
            </h2>
          </div>

          <div data-reveal="slide-right" className="shrink-0">
            {primaryEmail && !primaryEmail.isPlaceholder ? (
              <InteractiveLink href={primaryEmail.href} variant="primary">
                Start a Conversation
              </InteractiveLink>
            ) : (
              <InteractiveLink href="#works" variant="primary">
                View Selected Works
              </InteractiveLink>
            )}
          </div>
        </div>

        <div className="relative h-px w-full bg-hairline">
          <div
            data-reveal="line"
            className="h-px w-full origin-left bg-gradient-to-r from-accent-ui via-accent/60 to-transparent"
          />
        </div>

        {/* 3-Column Directory: MENU, SOCIAL, CONTACT */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: MENU */}
          <div data-reveal="card-cascade" className="lg:col-span-4">
            <h3 className="font-mono text-[11px] tracking-[0.22em] text-ink-secondary">
              MENU
            </h3>
            <ul className="mt-4 space-y-1">
              {menuLinks.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="group inline-flex min-h-11 items-center gap-2 font-sans text-sm text-ink-secondary transition-all duration-200 hover:translate-x-1 hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ui"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-accent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    />
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: SOCIAL */}
          <div data-reveal="card-cascade" className="lg:col-span-4">
            <h3 className="font-mono text-[11px] tracking-[0.22em] text-ink-secondary">
              SOCIAL
            </h3>
            <ul className="mt-4 space-y-1">
              {SITE_CONFIG.socials.map((social) => {
                const isExternal = !social.isPlaceholder;

                return (
                  <li key={social.id}>
                    {social.isPlaceholder ? (
                      <div className="inline-flex min-h-11 items-center gap-3">
                        <span className="font-sans text-sm text-ink-secondary">
                          {social.label}
                        </span>
                        <span className="rounded-full border border-hairline bg-surface px-2.5 py-0.5 font-mono text-[10px] text-ink-secondary">
                          {social.value}
                        </span>
                      </div>
                    ) : (
                      <a
                        href={social.href}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        className="group inline-flex min-h-11 items-center gap-1.5 font-sans text-sm text-ink-secondary transition-all duration-200 hover:translate-x-1 hover:text-accent-ui focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ui"
                      >
                        <span>{social.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-accent transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-ui" />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: CONTACT */}
          <div
            data-reveal="card-cascade"
            className="sm:col-span-2 lg:col-span-4"
          >
            <h3 className="font-mono text-[11px] tracking-[0.22em] text-ink-secondary">
              CONTACT
            </h3>
            <ul className="mt-4 space-y-2.5 font-sans text-sm">
              <li>
                {primaryEmail && !primaryEmail.isPlaceholder ? (
                  <a
                    href={primaryEmail.href}
                    className="group inline-flex min-h-11 items-center gap-2 font-medium text-ink-primary transition-colors hover:text-accent-ui focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ui"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-accent group-hover:text-accent-ui" />
                    <span>{primaryEmail.value}</span>
                  </a>
                ) : (
                  <span className="inline-flex min-h-11 items-center text-ink-secondary">
                    {primaryEmail?.value ?? 'Email not published yet'}
                  </span>
                )}
              </li>
              <li className="text-ink-primary/90">{SITE_CONFIG.owner.location}</li>
              <li className="flex items-start gap-2.5 pt-1 text-ink-primary/85">
                <span
                  aria-hidden="true"
                  className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent-ui shadow-[0_0_8px_rgba(143,215,251,0.65)]"
                />
                <span>{SITE_CONFIG.owner.availability}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Hairline Divider with Subtle Specular Beam Glint where Spotlight Crosses */}
        <div className="relative h-px w-full bg-hairline">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-[34%] w-[46%] bg-gradient-to-r from-transparent to-transparent ${
              isNightMode
                ? 'via-[#76c5ef]/75 shadow-[0_0_12px_rgba(118,197,239,0.45)]'
                : 'via-[#157eb7]/55'
            }`}
          />
        </div>

        {/* Metadata / Copyright Bar */}
        <div className="flex flex-col items-start justify-between gap-4 pt-6 pb-2 font-mono text-xs text-ink-secondary sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>&copy; {CURRENT_YEAR} AIDIL DEV &middot; All rights reserved</span>
            <span>Deploy: {SITE_CONFIG.deploymentTarget}</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <span>Built with React &amp; Tailwind CSS</span>
            <a
              href="#hero"
              className="group inline-flex min-h-11 items-center gap-1.5 text-ink-secondary transition-colors hover:text-accent-ui focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ui"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5 text-accent transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-accent-ui" />
            </a>
          </div>
        </div>
      </div>

      {/* Monumental Bottom Wordmark: optically trimmed Antonio glyph box (zero top/bottom dead bands, full "L" foot intact, vanishing bottom fade) */}
      <div className="pointer-events-none relative z-10 mx-auto max-w-7xl overflow-x-clip px-4 sm:px-8">
        <p
          data-reveal="wordmark"
          data-testid="footer-wordmark"
          aria-hidden="true"
          className="-mt-[0.155em] select-none text-center font-section text-[clamp(4.5rem,21vw,18rem)] leading-[1.04] font-bold tracking-[-0.02em] whitespace-nowrap uppercase"
          style={{
            backgroundImage: isNightMode
              ? 'linear-gradient(180deg, rgba(245, 245, 245, 0.96) 16%, rgba(168, 176, 184, 0.60) 56%, rgba(168, 176, 184, 0.18) 88%, transparent 100%)'
              : 'linear-gradient(180deg, rgba(17, 26, 34, 0.92) 16%, rgba(71, 88, 104, 0.52) 56%, rgba(71, 88, 104, 0.16) 88%, transparent 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          AIDIL DEV
        </p>
      </div>
    </footer>
  );
}
