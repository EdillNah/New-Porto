import type { ReactNode } from 'react';

export interface SectionHeaderProps {
  readonly index: string;
  readonly title: string;
  readonly headingId?: string;
  readonly subtitle?: string;
  readonly aside?: ReactNode;
}

/**
 * Open editorial section header pairing a sequential index with high-contrast display typography.
 */
export function SectionHeader({
  index,
  title,
  headingId,
  subtitle,
  aside,
}: SectionHeaderProps) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <div data-reveal="heading" className="lg:col-span-8">
          <span className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-ink-secondary">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-accent"
            />
            <span>{index}</span>
          </span>
          <h2
            id={headingId}
            className="mt-4 font-section text-5xl font-bold leading-[0.94] tracking-[-0.02em] uppercase text-ink-primary sm:text-6xl lg:text-[4.5rem]"
          >
            {title}
          </h2>
        </div>

        {subtitle || aside ? (
          <div data-reveal="slide-right" className="lg:col-span-4 lg:pb-1">
            {subtitle ? (
              <p className="max-w-xl font-sans text-sm leading-relaxed text-ink-secondary sm:text-base">
                {subtitle}
              </p>
            ) : null}
            {aside ? <div className="mt-3">{aside}</div> : null}
          </div>
        ) : null}
      </div>
      <div className="relative h-px w-full bg-hairline">
        <div
          data-reveal="line"
          className="h-px w-full origin-left bg-gradient-to-r from-accent-ui via-accent/60 to-transparent"
        />
      </div>
    </div>
  );
}
