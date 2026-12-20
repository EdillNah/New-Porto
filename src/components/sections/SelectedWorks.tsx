import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown } from 'lucide-react';
import { PROJECTS, type Project } from '../../data/projects';
import { useEditorialReveal } from '../../hooks/useEditorialReveal';
import { InteractiveLink } from '../ui/InteractiveLink';
import { SectionHeader } from '../ui/SectionHeader';

gsap.registerPlugin(useGSAP, ScrollTrigger);

function ProjectRow({
  project,
  index,
  isExpanded,
  onToggle,
}: {
  readonly project: Project;
  readonly index: number;
  readonly isExpanded: boolean;
  readonly onToggle: () => void;
}) {
  const rowIndex = `0${index + 1}`;
  const panelRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (!isExpanded || !panelRef.current) {
        return;
      }
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          panelRef.current,
          { y: -8, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.34,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
          },
        );
      });
    },
    { dependencies: [isExpanded], scope: panelRef },
  );

  return (
    <article
      data-reveal="item"
      className={`group relative border-b border-hairline transition-colors duration-300 ${
        isExpanded ? 'bg-surface/40' : 'hover:bg-surface/55'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-0.5 origin-top transition-transform duration-300 ${
          isExpanded
            ? 'scale-y-100 bg-accent-ui'
            : 'scale-y-0 bg-accent group-hover:scale-y-100'
        }`}
      />

      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={onToggle}
        className="grid w-full cursor-pointer gap-5 px-2 py-8 text-left transition-all sm:px-4 lg:grid-cols-12 lg:items-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui"
      >
        <div className="space-y-2.5 lg:col-span-6">
          <div className="flex items-baseline gap-4">
            <span
              className={`font-mono text-xs transition-colors duration-200 ${
                isExpanded
                  ? 'text-accent-ui'
                  : 'text-ink-secondary group-hover:text-accent-ui'
              }`}
            >
              {rowIndex}
            </span>
            <h3 className="font-display text-xl font-[800] tracking-tight text-ink-primary transition-transform duration-300 group-hover:translate-x-1.5 sm:text-2xl">
              {project.title}
            </h3>
          </div>
          <p className="max-w-2xl pl-8 font-sans text-sm leading-relaxed text-ink-secondary transition-colors duration-200 group-hover:text-ink-primary/85">
            {project.summary}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 pl-8 lg:col-span-4 lg:pl-0 lg:pt-1">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-hairline bg-surface px-3 py-1 font-mono text-[11px] text-ink-secondary transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-accent/70 group-hover:text-ink-primary"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 pl-8 lg:col-span-2 lg:justify-end lg:pl-0 lg:pt-1">
          <div className="text-left lg:text-right">
            <p className="font-mono text-xs text-ink-primary">{project.year}</p>
            <p className="mt-0.5 font-sans text-xs text-ink-secondary">
              {project.role}
            </p>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-300 group-hover:text-accent-ui ${
              isExpanded ? 'rotate-180 text-accent-ui' : ''
            }`}
          />
        </div>
      </button>

      {isExpanded ? (
        <div
          ref={panelRef}
          className="grid gap-6 border-t border-hairline px-4 py-6 sm:px-6 lg:grid-cols-12"
        >
          <div className="space-y-3 lg:col-span-7 lg:col-start-1 lg:pl-8">
            <p className="font-mono text-xs text-accent-ui">
              Technical Challenge &amp; Discipline ({project.category})
            </p>
            <p className="max-w-2xl font-sans text-sm leading-relaxed text-ink-secondary sm:text-base">
              {project.challenge}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:col-span-5 lg:justify-end">
            {project.liveUrl ? (
              <>
                <InteractiveLink
                  href={project.liveUrl}
                  variant="secondary"
                  external
                >
                  Live Demo
                </InteractiveLink>
                {project.repoUrl ? (
                  <InteractiveLink
                    href={project.repoUrl}
                    variant="inline"
                    external
                  >
                    Source Code
                  </InteractiveLink>
                ) : null}
              </>
            ) : project.repoUrl ? (
              <InteractiveLink
                href={project.repoUrl}
                variant="secondary"
                external
              >
                View on GitHub
              </InteractiveLink>
            ) : (
              <span className="font-mono text-xs text-ink-secondary">
                Repository link not published yet
              </span>
            )}
          </div>
        </div>
      ) : null}
    </article>
  );
}

/**
 * Full-width open interactive rows displaying selected works with expandable briefs.
 */
export function SelectedWorks() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [expandedIds, setExpandedIds] = useState<readonly string[]>(
    PROJECTS[0] ? [PROJECTS[0].id] : [],
  );

  useEditorialReveal(sectionRef);

  const allExpanded =
    PROJECTS.length > 0 && expandedIds.length === PROJECTS.length;

  const toggleProject = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleAll = () => {
    setExpandedIds(allExpanded ? [] : PROJECTS.map((project) => project.id));
  };

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [expandedIds]);

  return (
    <section
      ref={sectionRef}
      id="works"
      aria-labelledby="works-heading"
      className="border-t border-hairline bg-transparent py-24 md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <SectionHeader
          headingId="works-heading"
          index="02 / SELECTED WORKS"
          title="Curated archive & engineering studies."
          subtitle="Personal builds, creative coding labs, and collaborative team projects from GitHub."
          aside={
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-hairline bg-surface px-3 py-1 font-mono text-[11px] text-ink-secondary">
                0{PROJECTS.length} Projects &middot; Expandable
              </span>
              <button
                type="button"
                onClick={toggleAll}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--glass-pill-border)] bg-[var(--glass-pill-bg)] px-3.5 py-1 font-mono text-[11px] text-ink-primary backdrop-blur-md transition-all duration-200 hover:border-accent-ui hover:text-accent-ui focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui"
              >
                {allExpanded ? 'Collapse All' : 'Expand All'}
              </button>
            </div>
          }
        />

        <div className="mt-12 border-t border-hairline">
          {PROJECTS.map((project, index) => (
            <ProjectRow
              key={project.id}
              project={project}
              index={index}
              isExpanded={expandedIds.includes(project.id)}
              onToggle={() => toggleProject(project.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
