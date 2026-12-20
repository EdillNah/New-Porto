import { useEffect, useState } from 'react';

export type WebGLTier = 'high' | 'reduced' | 'fallback';

export interface DeviceCapability {
  isMobile: boolean;
  isTablet: boolean;
  prefersReducedMotion: boolean;
  isLowEndDevice: boolean;
  supportsWebGL: boolean;
  dprLimit: [number, number];
  webglTier: WebGLTier;
}

interface NavigatorWithMemory extends Navigator {
  readonly deviceMemory?: number;
}

function detectWebGLSupport(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ??
      canvas.getContext('webgl');

    if (!gl) {
      return false;
    }

    const loseContext = gl.getExtension('WEBGL_lose_context');
    if (loseContext) {
      loseContext.loseContext();
    }

    return true;
  } catch {
    return false;
  }
}

function readCapability(supportsWebGL: boolean): DeviceCapability {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isTablet: false,
      prefersReducedMotion: false,
      isLowEndDevice: false,
      supportsWebGL: false,
      dprLimit: [1, 1],
      webglTier: 'fallback',
    };
  }

  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const isTablet = window.matchMedia(
    '(min-width: 768px) and (max-width: 1023px)',
  ).matches;
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  const nav = navigator as NavigatorWithMemory;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const isLowEndDevice = cores <= 4 || memory <= 4;

  let webglTier: WebGLTier = 'high';
  if (!supportsWebGL || prefersReducedMotion) {
    webglTier = 'fallback';
  } else if (isMobile || isLowEndDevice) {
    webglTier = 'reduced';
  }

  const dprLimit: [number, number] =
    webglTier === 'high'
      ? [1, 2]
      : webglTier === 'reduced'
        ? [1, 1.5]
        : [1, 1];

  return {
    isMobile,
    isTablet,
    prefersReducedMotion,
    isLowEndDevice,
    supportsWebGL,
    dprLimit,
    webglTier,
  };
}

/**
 * Evaluates viewport tier, reduced-motion preference, hardware heuristics,
 * and WebGL availability so 3D scenes can scale down or fall back cleanly.
 */
export function useDeviceCapability(): DeviceCapability {
  const [supportsWebGL] = useState<boolean>(() => detectWebGLSupport());
  const [capability, setCapability] = useState<DeviceCapability>(() =>
    readCapability(supportsWebGL),
  );

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const tabletQuery = window.matchMedia(
      '(min-width: 768px) and (max-width: 1023px)',
    );
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      setCapability(readCapability(supportsWebGL));
    };

    update();

    mobileQuery.addEventListener('change', update);
    tabletQuery.addEventListener('change', update);
    motionQuery.addEventListener('change', update);

    return () => {
      mobileQuery.removeEventListener('change', update);
      tabletQuery.removeEventListener('change', update);
      motionQuery.removeEventListener('change', update);
    };
  }, [supportsWebGL]);

  return capability;
}
