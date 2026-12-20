import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../../data/site';
import { useTheme } from '../../hooks/useTheme';

/**
 * Sticky glassmorphism navigation bar with a minimal circular Night Mode toggle beside Contact.
 */
export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { isNightMode, toggleTheme } = useTheme();

  const desktopLinks = SITE_CONFIG.navigation.filter(
    (item) => item.id !== 'contact',
  );

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out ${
        isScrolled || isMenuOpen
          ? 'border-b border-[var(--glass-border)] bg-[var(--glass-bg)] shadow-[0_8px_32px_rgba(0,0,0,0.18),inset_0_-1px_0_var(--glass-inset)] backdrop-blur-xl backdrop-saturate-150'
          : 'border-b border-transparent bg-transparent backdrop-blur-none'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-16">
        <a
          href="#hero"
          onClick={handleLinkClick}
          className="inline-flex items-baseline gap-2.5 font-display text-base font-semibold tracking-tight text-ink-primary transition-colors hover:text-accent-ui focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ui"
        >
          <span>{SITE_CONFIG.owner.name}</span>
          <span className="font-mono text-[11px] font-normal text-ink-secondary">
            /00
          </span>
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {desktopLinks.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="relative font-sans text-xs font-medium tracking-wide text-ink-secondary transition-colors duration-200 after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 hover:text-ink-primary hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ui"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Circular Night/Light mode toggle positioned directly left of Contact */}
          <button
            type="button"
            data-testid="theme-toggle"
            aria-pressed={isNightMode}
            aria-label={
              isNightMode ? 'Switch to day mode' : 'Switch to night mode'
            }
            title={
              isNightMode ? 'Switch to day mode' : 'Switch to night mode'
            }
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              toggleTheme({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              });
            }}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glass-pill-border)] bg-[var(--glass-pill-bg)] shadow-[inset_0_1px_0_var(--glass-inset)] backdrop-blur-md transition-all duration-300 hover:border-accent hover:bg-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui md:h-9 md:w-9"
          >
            <span
              aria-hidden="true"
              className={`h-3.5 w-3.5 rounded-full transition-all duration-300 ${
                isNightMode
                  ? 'border-[1.75px] border-ink-primary bg-transparent shadow-[0_0_8px_rgba(118,197,239,0.45)]'
                  : 'bg-ink-primary shadow-[0_0_8px_rgba(59,119,153,0.45)]'
              }`}
            />
          </button>

          <a
            href="#contact"
            className="hidden items-center gap-1.5 rounded-full border border-accent/65 bg-[var(--glass-pill-bg)] px-4 py-1.5 font-mono text-[11px] tracking-wider text-ink-primary shadow-[inset_0_1px_0_var(--glass-inset)] backdrop-blur-md transition-all duration-300 hover:border-accent hover:bg-accent/25 hover:shadow-[inset_0_1px_0_var(--glass-inset),0_6px_20px_rgba(59,119,153,0.28)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ui sm:inline-flex"
          >
            <span>Contact</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-accent-ui" />
          </a>

          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={
              isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glass-pill-border)] bg-[var(--glass-pill-bg)] text-ink-primary shadow-[inset_0_1px_0_var(--glass-inset)] backdrop-blur-md transition-all duration-300 hover:border-accent md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui"
          >
            {isMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <nav
          id="mobile-navigation"
          aria-label="Mobile Navigation"
          className="border-t border-hairline bg-[var(--glass-bg)] px-6 py-6 backdrop-blur-xl md:hidden"
        >
          <ul className="space-y-4">
            {SITE_CONFIG.navigation.map((item, idx) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={handleLinkClick}
                  className="flex min-h-11 items-baseline justify-between border-b border-hairline pb-3 font-display text-lg font-medium text-ink-primary transition-colors hover:text-accent-ui"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-ink-secondary">
                    0{idx + 1}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
