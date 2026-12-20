import { useRef } from 'react';
import { STACK_GROUPS, WORKFLOW_STAGES } from '../../data/stack';
import { useEditorialReveal } from '../../hooks/useEditorialReveal';
import { SectionHeader } from '../ui/SectionHeader';

/**
 * Open tabular specification for core tooling and sequential engineering workflow in Indonesian.
 */
export function TechStack() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useEditorialReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="stack"
      aria-labelledby="stack-heading"
      className="border-t border-hairline bg-transparent py-24 md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <SectionHeader
          headingId="stack-heading"
          index="03 / TECH STACK & WORKFLOW"
          title="Deliberate tooling built for speed and clarity."
          subtitle="Client-side architecture engineered with strict typing, deterministic cleanup, and modular boundaries."
          aside={
            <span className="inline-block rounded-full border border-hairline bg-surface px-3 py-1 font-mono text-[11px] text-ink-secondary">
              0{STACK_GROUPS.length} Stack Layers &middot; 0
              {WORKFLOW_STAGES.length} Execution Phases
            </span>
          }
        />

        {/* Open tabular specification per category */}
        <div className="mt-12 border-t border-hairline">
          {STACK_GROUPS.map((group, groupIdx) => (
            <div
              key={group.id}
              className="grid gap-8 border-b border-hairline py-10 lg:grid-cols-12"
            >
              <div data-reveal="slide-left" className="lg:col-span-4">
                <span className="font-mono text-[11px] tracking-widest text-accent-ui">
                  0{groupIdx + 1} / {group.items.length} TOOLS
                </span>
                <h3 className="mt-2 font-display text-xl font-[800] text-ink-primary">
                  {group.title}
                </h3>
                <p className="mt-2 max-w-xs font-sans text-sm leading-relaxed text-ink-secondary">
                  {group.subtitle}
                </p>
              </div>

              <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:col-span-8">
                {group.items.map((item) => (
                  <div
                    key={item.name}
                    data-reveal="card-cascade"
                    className="group space-y-1.5 rounded-lg p-2.5 transition-colors duration-200 hover:bg-surface/45 sm:-m-3 sm:p-3"
                  >
                    <dt className="inline-flex items-center gap-2 font-mono text-xs font-medium text-ink-primary transition-colors group-hover:text-accent-ui">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-accent transition-transform duration-200 group-hover:scale-150 group-hover:bg-accent-ui"
                      />
                      <span>{item.name}</span>
                    </dt>
                    <dd className="pl-3.5 font-sans text-sm leading-relaxed text-ink-secondary transition-colors group-hover:text-ink-primary/85">
                      {item.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        {/* Sequential open workflow with tactile stage rails */}
        <div className="mt-16">
          <p className="font-mono text-xs tracking-wider text-ink-secondary uppercase">
            Execution Discipline
          </p>
          <div className="mt-6 grid gap-6 border-t border-hairline pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STAGES.map((stage) => (
              <div
                key={stage.step}
                data-reveal="card-cascade"
                className="group space-y-2.5 border-l-2 border-hairline py-2 pr-3 pl-5 transition-all duration-300 hover:border-accent-ui hover:bg-surface/35"
              >
                <span className="inline-flex items-center gap-2 font-mono text-xs text-accent-ui">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-accent transition-transform duration-300 group-hover:scale-150 group-hover:bg-accent-ui"
                  />
                  <span>{stage.step}</span>
                </span>
                <h3 className="font-display text-lg font-[800] text-ink-primary transition-transform duration-200 group-hover:translate-x-1">
                  {stage.title}
                </h3>
                <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
