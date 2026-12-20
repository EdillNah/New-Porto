import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../../data/site';
import { useEditorialReveal } from '../../hooks/useEditorialReveal';
import { InteractiveLink } from '../ui/InteractiveLink';
import { SectionHeader } from '../ui/SectionHeader';

/**
 * Open two-column editorial section presenting bio, profile context, and capabilities.
 */
export function About() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useEditorialReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="bg-transparent py-24 md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <SectionHeader
          headingId="about-heading"
          index="01 / ABOUT & CAPABILITIES"
          title="Measured engineering shaped by editorial craft."
          subtitle={SITE_CONFIG.owner.role}
          aside={
            <div className="flex flex-wrap items-center gap-4">
              <span className="rounded-full border border-hairline bg-surface px-3 py-1 font-mono text-[11px] text-ink-secondary">
                0{SITE_CONFIG.capabilities.length} Core Disciplines
              </span>
              <InteractiveLink href="#works" variant="inline">
                Explore Works
              </InteractiveLink>
            </div>
          }
        />

        <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left column: bio & concise metadata */}
          <div
            data-reveal="slide-left"
            className="space-y-6 border-l border-accent/45 pl-5 lg:col-span-5"
          >
            <p className="max-w-2xl font-sans text-base leading-relaxed text-ink-primary sm:text-lg">
              {SITE_CONFIG.owner.bio}
            </p>

            <p className="max-w-2xl font-sans text-sm leading-relaxed text-ink-secondary sm:text-base">
              {SITE_CONFIG.owner.bioSecondary}
            </p>

            <blockquote className="space-y-2 border-l-2 border-accent-ui/60 py-1 pl-4">
              <p className="font-sans text-sm italic leading-relaxed text-ink-primary/90 sm:text-base">
                &ldquo;{SITE_CONFIG.owner.quote.text}&rdquo;
              </p>
              <footer className="font-mono text-xs text-accent-ui">
                {SITE_CONFIG.owner.quote.author}
              </footer>
            </blockquote>

            <dl className="grid gap-5 border-t border-hairline pt-6 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <dt className="font-mono text-xs tracking-wider text-ink-secondary uppercase">
                  Location
                </dt>
                <dd className="mt-1 font-sans text-sm text-ink-primary">
                  {SITE_CONFIG.owner.location}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs tracking-wider text-ink-secondary uppercase">
                  Availability
                </dt>
                <dd className="mt-1.5 flex items-start gap-2.5 font-sans text-sm text-ink-primary">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent-ui shadow-[0_0_8px_rgba(143,215,251,0.65)]"
                  />
                  <span>{SITE_CONFIG.owner.availability}</span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Right column: open capability list with hairline dividers & interactive hover rails */}
          <div className="border-t border-hairline lg:col-span-7">
            {SITE_CONFIG.capabilities.map((capability, idx) => (
              <article
                key={capability.id}
                data-reveal="slide-right"
                className="group relative border-b border-hairline py-7 transition-colors duration-300 hover:bg-surface/45 sm:px-4"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-accent-ui transition-transform duration-300 group-hover:scale-y-100"
                />

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-baseline gap-4">
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-ink-secondary transition-colors group-hover:text-accent-ui">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-accent transition-transform duration-300 group-hover:scale-150 group-hover:bg-accent-ui"
                      />
                      <span>0{idx + 1}</span>
                    </span>
                    <h3 className="font-display text-lg font-[800] text-ink-primary transition-transform duration-300 group-hover:translate-x-1.5 sm:text-xl">
                      {capability.title}
                    </h3>
                  </div>

                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 -translate-x-1 text-accent opacity-35 transition-all duration-300 group-hover:translate-x-0 group-hover:-translate-y-0.5 group-hover:text-accent-ui group-hover:opacity-100"
                  />
                </div>

                <p className="mt-3 max-w-2xl pl-9 font-sans text-sm leading-relaxed text-ink-secondary transition-colors duration-300 group-hover:text-ink-primary/90 sm:text-base">
                  {capability.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
