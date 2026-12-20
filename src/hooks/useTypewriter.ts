import { useEffect, useState, useSyncExternalStore } from 'react';

export interface UseTypewriterOptions {
  readonly words: readonly string[];
  readonly typingMs?: number;
  readonly deletingMs?: number;
  readonly pauseMs?: number;
  readonly betweenWordsMs?: number;
}

export interface UseTypewriterResult {
  readonly displayText: string;
  readonly isReducedMotion: boolean;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

/**
 * Cycles through an array of strings with a type -> pause -> delete loop.
 * Cleans up timers on unmount and renders all terms statically under prefers-reduced-motion.
 */
export function useTypewriter({
  words,
  typingMs = 55,
  deletingMs = 32,
  pauseMs = 1600,
  betweenWordsMs = 260,
}: UseTypewriterOptions): UseTypewriterResult {
  const isReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const [wordIndex, setWordIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [phase, setPhase] = useState<'typing' | 'pausing' | 'deleting' | 'next'>(
    'typing',
  );

  useEffect(() => {
    if (isReducedMotion || words.length === 0) {
      return;
    }

    const currentWord = words[wordIndex % words.length] ?? '';
    let timeoutId = 0;

    if (phase === 'typing') {
      if (charCount < currentWord.length) {
        timeoutId = window.setTimeout(() => {
          setCharCount((prev) => prev + 1);
        }, typingMs);
      } else {
        timeoutId = window.setTimeout(() => {
          setPhase('pausing');
        }, pauseMs);
      }
    } else if (phase === 'pausing') {
      timeoutId = window.setTimeout(() => {
        setPhase('deleting');
      }, 0);
    } else if (phase === 'deleting') {
      if (charCount > 0) {
        timeoutId = window.setTimeout(() => {
          setCharCount((prev) => prev - 1);
        }, deletingMs);
      } else {
        timeoutId = window.setTimeout(() => {
          setPhase('next');
        }, betweenWordsMs);
      }
    } else {
      timeoutId = window.setTimeout(() => {
        setWordIndex((prev) => (prev + 1) % words.length);
        setPhase('typing');
      }, 0);
    }

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    isReducedMotion,
    words,
    wordIndex,
    charCount,
    phase,
    typingMs,
    deletingMs,
    pauseMs,
    betweenWordsMs,
  ]);

  if (isReducedMotion) {
    return {
      displayText: words.join(' • '),
      isReducedMotion: true,
    };
  }

  const activeWord = words[wordIndex % words.length] ?? '';
  return {
    displayText: activeWord.slice(0, charCount),
    isReducedMotion: false,
  };
}
