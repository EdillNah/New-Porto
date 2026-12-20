import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

export type ThemeMode = 'night' | 'light';

export interface ThemeWaveOrigin {
  readonly x: number;
  readonly y: number;
}

export interface ThemeWaveDetail {
  readonly x: number;
  readonly y: number;
  readonly maxRadius: number;
  readonly toNight: boolean;
}

const THEME_STORAGE_KEY = 'portfolio-theme-mode';
const THEME_CHANGE_EVENT = 'portfolio-theme-change';
export const THEME_WAVE_EVENT = 'portfolio-theme-wave';

function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') {
    return 'night';
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' ? 'light' : 'night';
  } catch {
    return 'night';
  }
}

function applyThemeToDocument(mode: ThemeMode): void {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.setAttribute('data-theme', mode);
  document.documentElement.style.colorScheme = mode === 'night' ? 'dark' : 'light';

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', mode === 'night' ? '#141414' : '#F4F7F9');
  }
}

function subscribeTheme(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener(THEME_CHANGE_EVENT, callback);
  window.addEventListener('storage', onStorage);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    window.removeEventListener('storage', onStorage);
  };
}

function getThemeSnapshot(): ThemeMode {
  return readStoredTheme();
}

function getServerThemeSnapshot(): ThemeMode {
  return 'night';
}

export interface UseThemeResult {
  readonly theme: ThemeMode;
  readonly isNightMode: boolean;
  readonly toggleTheme: (origin?: ThemeWaveOrigin) => void;
  readonly setTheme: (next: ThemeMode) => void;
}

/**
 * Synchronizes Night/Light theme state across components and persists user preference.
 */
export function useTheme(): UseThemeResult {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
    applyThemeToDocument(next);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const toggleTheme = useCallback(
    (origin?: ThemeWaveOrigin) => {
      const current = readStoredTheme();
      const next: ThemeMode = current === 'night' ? 'light' : 'night';
      const toNight = next === 'night';

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion || typeof document === 'undefined') {
        setTheme(next);
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? 32;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      window.dispatchEvent(
        new CustomEvent<ThemeWaveDetail>(THEME_WAVE_EVENT, {
          detail: { x, y, maxRadius, toNight },
        }),
      );

      const docWithTransition = document as Document & {
        startViewTransition?: (updateCallback: () => void) => {
          ready: Promise<void>;
        };
      };

      if (typeof docWithTransition.startViewTransition === 'function') {
        try {
          const transition = docWithTransition.startViewTransition(() => {
            flushSync(() => {
              setTheme(next);
            });
          });

          void transition.ready
            .then(() => {
              document.documentElement.animate(
                {
                  clipPath: [
                    `circle(0px at ${x}px ${y}px)`,
                    `circle(${maxRadius}px at ${x}px ${y}px)`,
                  ],
                },
                {
                  duration: 680,
                  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  pseudoElement: '::view-transition-new(root)',
                },
              );
            })
            .catch(() => {
              // Ignore aborted transitions when rapidly re-toggled.
            });
          return;
        } catch {
          // Fall back cleanly if View Transitions cannot start.
        }
      }

      setTheme(next);
    },
    [setTheme],
  );

  return {
    theme,
    isNightMode: theme === 'night',
    toggleTheme,
    setTheme,
  };
}
