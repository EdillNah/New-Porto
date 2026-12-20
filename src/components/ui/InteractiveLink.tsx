import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

export type InteractiveLinkVariant = 'primary' | 'secondary' | 'inline';

export interface InteractiveLinkProps {
  readonly href: string;
  readonly children: ReactNode;
  readonly variant?: InteractiveLinkVariant;
  readonly external?: boolean;
  readonly showArrow?: boolean;
  readonly className?: string;
}

const VARIANT_CLASSES: Record<InteractiveLinkVariant, string> = {
  primary:
    'inline-flex min-h-11 items-center gap-2 rounded-full border border-accent/75 bg-accent/20 px-6 py-2.5 font-sans text-sm font-medium text-ink-primary shadow-[inset_0_1px_0_var(--glass-inset),0_8px_24px_rgba(0,0,0,0.16)] backdrop-blur-md transition-all duration-300 hover:border-accent-ui hover:bg-accent/30 hover:shadow-[inset_0_1px_0_var(--glass-inset),0_10px_28px_rgba(59,119,153,0.28)]',
  secondary:
    'inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--glass-pill-border)] bg-[var(--glass-pill-bg)] px-6 py-2.5 font-sans text-sm font-medium text-ink-secondary shadow-[inset_0_1px_0_var(--glass-inset)] backdrop-blur-md transition-all duration-300 hover:border-accent/80 hover:bg-surface/80 hover:text-ink-primary',
  inline:
    'inline-flex min-h-11 items-center gap-1.5 font-sans text-sm font-medium text-ink-secondary transition-colors hover:text-ink-primary',
};

/**
 * Editorial interactive link primitive with keyboard focus rings and optional external indicator.
 */
export function InteractiveLink({
  href,
  children,
  variant = 'inline',
  external = false,
  showArrow = true,
  className = '',
}: InteractiveLinkProps) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={`group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ui ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <span>{children}</span>
      {showArrow ? (
        <ArrowUpRight className="h-4 w-4 text-accent-ui transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink-primary" />
      ) : null}
    </a>
  );
}
