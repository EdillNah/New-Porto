import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useDeviceCapability } from '../../hooks/useDeviceCapability';
import { useTheme } from '../../hooks/useTheme';

const HERO_SHADER_DEFAULTS = {
  orbSpeed: 0.22,
  mouseInfluence: 0.14,
  ditherSpread: 0.19,       // tactile frosted-grain dispersion across gradient & beam
  grainIntensity: 0.085,    // crisp grainy gradient texture rendered underneath ASCII
  beamIntensity: 0.34,      // matches FooterAtmosphere beamOpacityNight (0.34)
  halftonePitch: 7.0,       // matches FooterAtmosphere halftoneSpacingPx (7px)
  halftoneOpacity: 0.18,    // matches FooterAtmosphere halftoneOpacityNight
  asciiCellW: 23.4,         // matches FooterAtmosphere 11.5px + 16.5px tracking
  asciiCellH: 24.0,         // matches FooterAtmosphere 24px line-height
  asciiAmbientOpacity: 0.04,
  asciiHighlightOpacity: 0.40,
  asciiCursorOpacity: 0.38,
  asciiFps: 7.0,
} as const;

const NIGHT_PALETTE = {
  void: '#141414',
  abyss: '#041620',
  surface: '#05202e',
  deep: '#157eb7',
  primary: '#3b7799',
  bright: '#1b9ee4',
  highlight: '#48b1ea',
  beamCore: '#76c5ef',
  asciiHighlight: '#A7D8F5',
  baseFade: '#141414',
} as const;

const LIGHT_PALETTE = {
  void: '#F4F7F9',
  abyss: '#E6F0F6',
  surface: '#D9EAF4',
  deep: '#89C0E0',
  primary: '#3b7799',
  bright: '#48b1ea',
  highlight: '#1F5D80',
  beamCore: '#48b1ea',
  asciiHighlight: '#1F5D80',
  baseFade: '#F4F7F9',
} as const;

const HERO_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const HERO_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uDpr;
  uniform vec2 uMouse;
  uniform float uScroll;
  uniform float uQuality;

  uniform float uOrbSpeed;
  uniform float uMouseInfluence;
  uniform float uDitherSpread;
  uniform float uGrainIntensity;
  uniform float uBeamIntensity;
  uniform float uHalftonePitch;
  uniform float uHalftoneOpacity;
  uniform vec2 uAsciiCellSize;
  uniform float uAsciiAmbientOpacity;
  uniform float uAsciiHighlightOpacity;
  uniform float uAsciiCursorOpacity;
  uniform float uAsciiFps;
  uniform float uIsLightMode;

  uniform vec3 uColorVoid;
  uniform vec3 uColorAbyss;
  uniform vec3 uColorSurface;
  uniform vec3 uColorDeep;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorBright;
  uniform vec3 uColorHighlight;
  uniform vec3 uColorBeamCore;
  uniform vec3 uColorAsciiHighlight;
  uniform vec3 uColorBaseFade;

  float hash21(vec2 p) {
    // High-dispersion trigonometric hash so adjacent ASCII cells are completely decorrelated
    float h = dot(p, vec2(127.1, 311.7));
    return fract(sin(h) * 43758.5453123);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm2(vec2 p) {
    float val = 0.0;
    val += 0.62 * valueNoise(p);
    p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.04;
    val += 0.38 * valueNoise(p);
    return val;
  }

  float softOrb(vec2 p, vec2 center, float radius, float warpAmt, float t) {
    vec2 d = p - center;
    float dist = length(d);
    float organicWarp = (fbm2(p * 2.4 + vec2(t * 0.45, -t * 0.35)) - 0.5) * warpAmt;
    float r = max(dist + organicWarp, 0.0);
    return exp(-pow(r / radius, 2.0) * 3.8);
  }

  float ellipticalGlow(vec2 uv, vec2 center, vec2 radii) {
    vec2 d = (uv - center) / max(radii, vec2(0.001));
    return exp(-dot(d, d) * 1.9);
  }

  float sampleFocusedBeam(vec2 uv, float aspect, float t, vec2 mouseOffset) {
    // Matches FooterAtmosphere focused -16deg luminous highlight beam behind right/silhouette stage
    vec2 p = (uv - vec2(0.58, 0.50)) * vec2(aspect, 1.0);
    vec2 drift = vec2(sin(t * 0.45) * 0.03, cos(t * 0.35) * 0.02) + mouseOffset * 0.25;
    vec2 axis = normalize(vec2(0.2756, -0.9613)); // -16 deg beam angle
    vec2 delta = p - drift;
    float perp = abs(delta.x * axis.y - delta.y * axis.x);
    float core = exp(-pow(perp / 0.24, 2.0) * 1.55);
    float verticalFade = smoothstep(0.04, 0.34, uv.y) * (1.0 - smoothstep(0.86, 1.04, uv.y));
    return clamp(core * verticalFade, 0.0, 1.0);
  }

  float sampleHalftoneGrid(vec2 fragCoord, float pitchPx) {
    // Matches FooterAtmosphere 7px micro-dot lattice rotated -6deg
    float angle = -0.104719755; // -6 deg in radians
    float c = cos(angle);
    float s = sin(angle);
    vec2 rotCoord = mat2(c, -s, s, c) * fragCoord;
    vec2 cell = fract(rotCoord / pitchPx) - 0.5;
    float dist = length(cell) * pitchPx;
    return 1.0 - smoothstep(0.95, 1.25, dist);
  }

  float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
    return length(pa - ba * h);
  }

  float sdBoxRing(vec2 p, vec2 halfSize) {
    vec2 q = abs(p) - halfSize;
    float outer = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    return abs(outer);
  }

  // Crisp distinct random ASCII glyphs (0 1 2 3 5 7 8 9 A E S X # $ % & * + ? / =)
  float sampleUniformAsciiGlyph(int glyphIndex, vec2 cellNorm) {
    // Scale centered ~11.5px glyph inside 23.4 x 24px monospace cell spacing
    vec2 c = (cellNorm - 0.5) * vec2(2.05, 1.85);
    if (abs(c.x) > 0.35 || abs(c.y) > 0.42) {
      return 0.0;
    }
    float d = 1.0;

    if (glyphIndex == 0) {
      // 'A'
      float legL = sdSegment(c, vec2(-0.12, -0.24), vec2(0.0, 0.24));
      float legR = sdSegment(c, vec2(0.0, 0.24), vec2(0.12, -0.24));
      float bar = sdSegment(c, vec2(-0.07, -0.04), vec2(0.07, -0.04));
      d = min(min(legL, legR), bar);
    } else if (glyphIndex == 1) {
      // 'E'
      float spine = sdSegment(c, vec2(-0.10, -0.24), vec2(-0.10, 0.24));
      float top = sdSegment(c, vec2(-0.10, 0.24), vec2(0.11, 0.24));
      float mid = sdSegment(c, vec2(-0.10, 0.0), vec2(0.08, 0.0));
      float bot = sdSegment(c, vec2(-0.10, -0.24), vec2(0.11, -0.24));
      d = min(min(spine, top), min(mid, bot));
    } else if (glyphIndex == 2) {
      // 'S'
      float sTop = min(
        sdSegment(c, vec2(0.11, 0.22), vec2(-0.10, 0.22)),
        sdSegment(c, vec2(-0.10, 0.22), vec2(-0.10, 0.02))
      );
      float sMid = sdSegment(c, vec2(-0.10, 0.02), vec2(0.11, -0.02));
      float sBot = min(
        sdSegment(c, vec2(0.11, -0.02), vec2(0.11, -0.22)),
        sdSegment(c, vec2(0.11, -0.22), vec2(-0.11, -0.22))
      );
      d = min(sTop, min(sMid, sBot));
    } else if (glyphIndex == 3) {
      // 'X'
      d = min(
        sdSegment(c, vec2(-0.12, -0.24), vec2(0.12, 0.24)),
        sdSegment(c, vec2(-0.12, 0.24), vec2(0.12, -0.24))
      );
    } else if (glyphIndex == 4) {
      // '8'
      d = min(
        sdBoxRing(c - vec2(0.0, 0.11), vec2(0.10, 0.11)),
        sdBoxRing(c - vec2(0.0, -0.11), vec2(0.10, 0.11))
      );
    } else if (glyphIndex == 5) {
      // '1'
      d = min(
        sdSegment(c, vec2(0.01, -0.24), vec2(0.01, 0.24)),
        min(
          sdSegment(c, vec2(-0.07, 0.15), vec2(0.01, 0.24)),
          sdSegment(c, vec2(-0.09, -0.24), vec2(0.10, -0.24))
        )
      );
    } else if (glyphIndex == 6) {
      // '$'
      float sTop = min(
        sdSegment(c, vec2(0.11, 0.19), vec2(-0.10, 0.19)),
        sdSegment(c, vec2(-0.10, 0.19), vec2(-0.10, 0.01))
      );
      float sMid = sdSegment(c, vec2(-0.10, 0.01), vec2(0.11, -0.01));
      float sBot = min(
        sdSegment(c, vec2(0.11, -0.01), vec2(0.11, -0.19)),
        sdSegment(c, vec2(0.11, -0.19), vec2(-0.11, -0.19))
      );
      d = min(min(sTop, min(sMid, sBot)), sdSegment(c, vec2(0.0, 0.27), vec2(0.0, -0.27)));
    } else if (glyphIndex == 7) {
      // '2'
      d = min(
        sdSegment(c, vec2(-0.11, 0.22), vec2(0.11, 0.22)),
        min(
          sdSegment(c, vec2(0.11, 0.22), vec2(0.11, 0.02)),
          min(
            sdSegment(c, vec2(0.11, 0.02), vec2(-0.11, -0.22)),
            sdSegment(c, vec2(-0.11, -0.22), vec2(0.12, -0.22))
          )
        )
      );
    } else if (glyphIndex == 8) {
      // '/'
      d = sdSegment(c, vec2(-0.13, -0.24), vec2(0.13, 0.24));
    } else if (glyphIndex == 9) {
      // '9'
      d = min(
        sdBoxRing(c - vec2(0.0, 0.11), vec2(0.10, 0.12)),
        min(
          sdSegment(c, vec2(0.10, 0.11), vec2(0.10, -0.23)),
          sdSegment(c, vec2(0.10, -0.23), vec2(-0.08, -0.23))
        )
      );
    } else if (glyphIndex == 10) {
      // '&'
      float topLoop = sdBoxRing(c - vec2(-0.02, 0.13), vec2(0.07, 0.09));
      float botLoop = sdBoxRing(c - vec2(-0.03, -0.11), vec2(0.09, 0.11));
      float leg = sdSegment(c, vec2(-0.09, 0.06), vec2(0.13, -0.22));
      d = min(topLoop, min(botLoop, leg));
    } else if (glyphIndex == 11) {
      // '%'
      float slash = sdSegment(c, vec2(-0.13, -0.24), vec2(0.13, 0.24));
      float r1 = abs(length(c - vec2(-0.09, 0.15)) - 0.05);
      float r2 = abs(length(c - vec2(0.09, -0.15)) - 0.05);
      d = min(slash, min(r1, r2));
    } else if (glyphIndex == 12) {
      // '3'
      d = min(
        sdSegment(c, vec2(0.11, 0.23), vec2(0.11, -0.23)),
        min(
          sdSegment(c, vec2(-0.10, 0.23), vec2(0.11, 0.23)),
          min(
            sdSegment(c, vec2(-0.07, 0.01), vec2(0.11, 0.01)),
            sdSegment(c, vec2(-0.10, -0.23), vec2(0.11, -0.23))
          )
        )
      );
    } else if (glyphIndex == 13) {
      // '5'
      float top = min(
        sdSegment(c, vec2(0.11, 0.24), vec2(-0.10, 0.24)),
        sdSegment(c, vec2(-0.10, 0.24), vec2(-0.10, 0.02))
      );
      float mid = sdSegment(c, vec2(-0.10, 0.02), vec2(0.11, -0.01));
      float bot = min(
        sdSegment(c, vec2(0.11, -0.01), vec2(0.11, -0.24)),
        sdSegment(c, vec2(0.11, -0.24), vec2(-0.11, -0.24))
      );
      d = min(top, min(mid, bot));
    } else if (glyphIndex == 14) {
      // '='
      d = min(
        sdSegment(c, vec2(-0.13, 0.07), vec2(0.13, 0.07)),
        sdSegment(c, vec2(-0.13, -0.07), vec2(0.13, -0.07))
      );
    } else if (glyphIndex == 15) {
      // '*'
      float d1 = sdSegment(c, vec2(0.0, -0.16), vec2(0.0, 0.16));
      float d2 = sdSegment(c, vec2(-0.13, -0.09), vec2(0.13, 0.09));
      float d3 = sdSegment(c, vec2(-0.13, 0.09), vec2(0.13, -0.09));
      d = min(d1, min(d2, d3));
    } else if (glyphIndex == 16) {
      // '#'
      float v = min(
        sdSegment(c, vec2(-0.07, -0.24), vec2(-0.03, 0.24)),
        sdSegment(c, vec2(0.05, -0.24), vec2(0.09, 0.24))
      );
      float h = min(
        sdSegment(c, vec2(-0.14, 0.08), vec2(0.14, 0.08)),
        sdSegment(c, vec2(-0.14, -0.08), vec2(0.14, -0.08))
      );
      d = min(v, h);
    } else if (glyphIndex == 17) {
      // '0'
      d = min(
        sdBoxRing(c, vec2(0.11, 0.23)),
        sdSegment(c, vec2(-0.06, -0.13), vec2(0.06, 0.13))
      );
    } else if (glyphIndex == 18) {
      // '?'
      float hook = min(
        sdSegment(c, vec2(-0.10, 0.17), vec2(0.0, 0.24)),
        min(
          sdSegment(c, vec2(0.0, 0.24), vec2(0.11, 0.15)),
          min(
            sdSegment(c, vec2(0.11, 0.15), vec2(0.0, 0.02)),
            sdSegment(c, vec2(0.0, 0.02), vec2(0.0, -0.09))
          )
        )
      );
      float dotQ = length(c - vec2(0.0, -0.21)) - 0.015;
      d = min(hook, dotQ);
    } else if (glyphIndex == 19) {
      // '7'
      d = min(
        sdSegment(c, vec2(-0.12, 0.24), vec2(0.12, 0.24)),
        sdSegment(c, vec2(0.12, 0.24), vec2(-0.04, -0.24))
      );
    } else {
      // '+'
      d = min(
        sdSegment(c, vec2(0.0, -0.14), vec2(0.0, 0.14)),
        sdSegment(c, vec2(-0.13, 0.0), vec2(0.13, 0.0))
      );
    }

    return 1.0 - smoothstep(0.032, 0.072, d);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float t = uTime * uOrbSpeed;
    vec2 mouseOffset = uMouse * vec2(aspect, 1.0) * uMouseInfluence;
    vec2 uv = vUv;

    // Layer 1: Tactile Grainy Mesh Gradient (frosted noise diffusion across gradient stops)
    vec2 grainUvJitter = vec2(
      hash21(gl_FragCoord.xy * 0.52) - 0.5,
      hash21(gl_FragCoord.xy * 0.52 + vec2(37.4, 91.2)) - 0.5
    ) * uDitherSpread * 0.045;
    vec2 meshDrift = vec2(sin(t * 0.45) * 0.02, cos(t * 0.38) * 0.015) + mouseOffset * 0.08;
    vec2 uvGrain = uv + grainUvJitter;

    float meshOuter = ellipticalGlow(uvGrain, vec2(0.56, 0.48) + meshDrift, vec2(0.46, 0.56));
    float meshCore = ellipticalGlow(uvGrain, vec2(0.60, 0.46) + meshDrift * 1.2, vec2(0.32, 0.42));
    float meshLower = ellipticalGlow(uvGrain, vec2(0.48, 0.26) - meshDrift * 0.8, vec2(0.48, 0.38));

    // Add fine risograph dither stipple across the mid-tone teal/blue gradient transition
    float ditherStipple = (hash21(gl_FragCoord.xy * 0.78) - 0.5) * uDitherSpread;
    float outerGrain = clamp(meshOuter + ditherStipple * (0.35 + meshOuter * (1.0 - meshOuter) * 2.4), 0.0, 1.0);
    float coreGrain = clamp(meshCore + ditherStipple * (0.30 + meshCore * (1.0 - meshCore) * 2.2), 0.0, 1.0);

    vec3 color = mix(uColorVoid, uColorAbyss, smoothstep(0.02, 0.28, outerGrain));
    color = mix(color, uColorSurface, smoothstep(0.14, 0.48, outerGrain));
    color = mix(color, uColorPrimary, smoothstep(0.24, 0.68, max(coreGrain, meshLower * 0.82)) * 0.58);
    color = mix(color, uColorDeep, smoothstep(0.36, 0.82, coreGrain) * 0.52);
    color = mix(color, uColorBright, smoothstep(0.54, 0.94, coreGrain) * 0.38);

    // Layer 2: Focused Luminous Light Beam & Ambient Core (grain-textured & screen-blended)
    float focusedBeam = sampleFocusedBeam(uvGrain, aspect, t, mouseOffset);
    float ambientSwell = ellipticalGlow(uvGrain, vec2(0.58, 0.46) + meshDrift, vec2(0.38, 0.42));

    vec2 cursorUv = uMouse + 0.5;
    vec2 cursorDeltaPx = (uv - cursorUv) * uResolution / max(uDpr, 1.0);
    float cursorHalo = exp(-dot(cursorDeltaPx, cursorDeltaPx) / (155.0 * 155.0));

    vec3 beamColor = mix(uColorPrimary, uColorHighlight, smoothstep(0.15, 0.72, focusedBeam));
    beamColor = mix(beamColor, uColorBeamCore, smoothstep(0.55, 0.95, focusedBeam));
    float beamAlpha = clamp(
      focusedBeam * uBeamIntensity + ambientSwell * 0.16 + cursorHalo * 0.20 + ditherStipple * 0.18 * focusedBeam,
      0.0,
      0.54
    );

    if (uIsLightMode < 0.5) {
      color = 1.0 - (1.0 - color) * (1.0 - beamColor * beamAlpha);
    } else {
      color = mix(color, beamColor, beamAlpha * 0.48);
    }

    // Layer 3: Subtle Editorial Halftone Micro-Dots (7px spacing, -6deg, masked to highlight zone)
    float halftoneDot = sampleHalftoneGrid(gl_FragCoord.xy, max(uHalftonePitch, 4.0) * max(uDpr, 1.0));
    float halftoneZone = ellipticalGlow(uv, vec2(0.59, 0.48), vec2(0.38, 0.48));
    color = mix(
      color,
      uColorBeamCore,
      halftoneDot * smoothstep(0.08, 0.55, halftoneZone) * uHalftoneOpacity
    );

    // Layer 4: Apply calibrated gradient grain BEFORE random ASCII so ASCII crisply overlays (menimpa) it
    float bgGrain = hash21(gl_FragCoord.xy + fract(uTime * 11.3) * 193.0) - 0.5;
    color = clamp(color + bgGrain * uGrainIntensity * smoothstep(0.02, 0.45, max(outerGrain, beamAlpha)), 0.0, 1.0);

    // Layer 5 (Top Overlay): Uniform Random ASCII Grid cleanly overlaid on top of grainy gradient
    vec2 cellPx = max(uAsciiCellSize, vec2(12.0)) * max(uDpr, 1.0);
    vec2 cellIndex = floor(gl_FragCoord.xy / cellPx);
    vec2 cellCenterUv = ((cellIndex + 0.5) * cellPx) / max(uResolution, vec2(1.0));
    vec2 localNorm = fract(gl_FragCoord.xy / cellPx);

    // 7 FPS throttled independent per-cell mutation yielding truly random non-repeating chars
    float qTime = floor(uTime * max(uAsciiFps, 1.0));
    float cellSeed = hash21(cellIndex * 7.13 + vec2(19.3, 47.9));
    float mutStep = floor(qTime * 0.35 + cellSeed * 37.0);
    float randVal = hash21(cellIndex * 11.71 + vec2(mutStep * 23.17, mutStep * 41.89));

    int glyphIdx = int(floor(clamp(randVal, 0.0, 0.999) * 21.0));
    float glyphMask = sampleUniformAsciiGlyph(glyphIdx, localNorm);

    if (glyphMask > 0.01) {
      float ambZone = ellipticalGlow(cellCenterUv, vec2(0.56, 0.48), vec2(0.54, 0.58));
      float beamZone = ellipticalGlow(cellCenterUv, vec2(0.60, 0.48), vec2(0.26, 0.48));
      vec2 cellCursorDeltaPx = (cellCenterUv - cursorUv) * uResolution / max(uDpr, 1.0);
      float cellCursorZone = exp(-dot(cellCursorDeltaPx, cellCursorDeltaPx) / (140.0 * 140.0));

      float leftTextQuiet = mix(0.28, 1.0, smoothstep(0.24, 0.48, cellCenterUv.x));
      float asciiAlpha = max(
        ambZone * uAsciiAmbientOpacity,
        max(beamZone * uAsciiHighlightOpacity, cellCursorZone * uAsciiCursorOpacity)
      ) * leftTextQuiet;

      color = mix(color, uColorAsciiHighlight, glyphMask * clamp(asciiAlpha, 0.0, 0.46));
    }

    // Bottom seamless dissolve into #141414 & scroll attenuation matching Hero transitions
    float bottomDissolve = smoothstep(0.0, 0.28, uv.y);
    float scrollFade = 1.0 - smoothstep(0.25, 1.0, uScroll) * 0.75;
    color = mix(uColorBaseFade, color, bottomDissolve * scrollFade);

    gl_FragColor = vec4(max(color, vec3(0.0)), 1.0);
    #include <colorspace_fragment>
  }
`;

interface AuroraShaderPlaneProps {
  readonly pointerTargetRef: RefObject<{ x: number; y: number }>;
  readonly scrollTargetRef: RefObject<number>;
  readonly isReducedTier: boolean;
  readonly isNightMode: boolean;
}

function AuroraShaderPlane({
  pointerTargetRef,
  scrollTargetRef,
  isReducedTier,
  isNightMode,
}: AuroraShaderPlaneProps) {
  const { size, viewport, gl, scene, camera } = useThree();
  const geometryRef = useRef<THREE.PlaneGeometry | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const elapsedRef = useRef<number>(0);

  const initialUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uDpr: { value: 1 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uQuality: { value: isReducedTier ? 0 : 1 },
      uOrbSpeed: { value: HERO_SHADER_DEFAULTS.orbSpeed },
      uMouseInfluence: { value: HERO_SHADER_DEFAULTS.mouseInfluence },
      uDitherSpread: { value: HERO_SHADER_DEFAULTS.ditherSpread },
      uGrainIntensity: { value: HERO_SHADER_DEFAULTS.grainIntensity },
      uBeamIntensity: { value: HERO_SHADER_DEFAULTS.beamIntensity },
      uHalftonePitch: { value: HERO_SHADER_DEFAULTS.halftonePitch },
      uHalftoneOpacity: { value: HERO_SHADER_DEFAULTS.halftoneOpacity },
      uAsciiCellSize: {
        value: new THREE.Vector2(
          HERO_SHADER_DEFAULTS.asciiCellW,
          HERO_SHADER_DEFAULTS.asciiCellH,
        ),
      },
      uAsciiAmbientOpacity: { value: HERO_SHADER_DEFAULTS.asciiAmbientOpacity },
      uAsciiHighlightOpacity: {
        value: HERO_SHADER_DEFAULTS.asciiHighlightOpacity,
      },
      uAsciiCursorOpacity: { value: HERO_SHADER_DEFAULTS.asciiCursorOpacity },
      uAsciiFps: { value: HERO_SHADER_DEFAULTS.asciiFps },
      uIsLightMode: { value: isNightMode ? 0 : 1 },
      uColorVoid: { value: new THREE.Color(NIGHT_PALETTE.void) },
      uColorAbyss: { value: new THREE.Color(NIGHT_PALETTE.abyss) },
      uColorSurface: { value: new THREE.Color(NIGHT_PALETTE.surface) },
      uColorDeep: { value: new THREE.Color(NIGHT_PALETTE.deep) },
      uColorPrimary: { value: new THREE.Color(NIGHT_PALETTE.primary) },
      uColorBright: { value: new THREE.Color(NIGHT_PALETTE.bright) },
      uColorHighlight: { value: new THREE.Color(NIGHT_PALETTE.highlight) },
      uColorBeamCore: { value: new THREE.Color(NIGHT_PALETTE.beamCore) },
      uColorAsciiHighlight: {
        value: new THREE.Color(NIGHT_PALETTE.asciiHighlight),
      },
      uColorBaseFade: { value: new THREE.Color(NIGHT_PALETTE.baseFade) },
    }),
    // Uniforms re-initialize automatically when key={HERO_FRAGMENT_SHADER} remounts AuroraShaderPlane on HMR.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    const geometry = geometryRef.current;
    const material = materialRef.current;
    if (material) {
      material.needsUpdate = true;
    }

    return () => {
      geometry?.dispose();
      material?.dispose();
    };
  }, []);

  useLayoutEffect(() => {
    const material = materialRef.current;
    if (!material) {
      return;
    }

    const active = isNightMode ? NIGHT_PALETTE : LIGHT_PALETTE;
    material.uniforms.uIsLightMode.value = isNightMode ? 0 : 1;
    (material.uniforms.uColorVoid.value as THREE.Color).set(active.void);
    (material.uniforms.uColorAbyss.value as THREE.Color).set(active.abyss);
    (material.uniforms.uColorSurface.value as THREE.Color).set(active.surface);
    (material.uniforms.uColorDeep.value as THREE.Color).set(active.deep);
    (material.uniforms.uColorPrimary.value as THREE.Color).set(active.primary);
    (material.uniforms.uColorBright.value as THREE.Color).set(active.bright);
    (material.uniforms.uColorHighlight.value as THREE.Color).set(active.highlight);
    (material.uniforms.uColorBeamCore.value as THREE.Color).set(active.beamCore);
    (material.uniforms.uColorAsciiHighlight.value as THREE.Color).set(
      active.asciiHighlight,
    );
    (material.uniforms.uColorBaseFade.value as THREE.Color).set(active.baseFade);
    gl.render(scene, camera);
  }, [isNightMode, gl, scene, camera]);

  useEffect(() => {
    const material = materialRef.current;
    if (!material) {
      return;
    }

    const dpr = viewport.dpr;
    const resUniform = material.uniforms.uResolution.value as THREE.Vector2;
    resUniform.set(size.width * dpr, size.height * dpr);
    material.uniforms.uDpr.value = dpr;
    material.uniforms.uQuality.value = isReducedTier ? 0 : 1;
  }, [size.width, size.height, viewport.dpr, isReducedTier]);

  useFrame((_, delta) => {
    const material = materialRef.current;
    if (!material) {
      return;
    }

    const clampedDelta = Math.min(delta, 0.05);
    elapsedRef.current += clampedDelta;
    material.uniforms.uTime.value = elapsedRef.current;

    const target = pointerTargetRef.current;
    const mouseUniform = material.uniforms.uMouse.value as THREE.Vector2;
    const lerpFactor = 1 - Math.exp(-4.0 * clampedDelta);
    mouseUniform.x = THREE.MathUtils.lerp(mouseUniform.x, target.x, lerpFactor);
    mouseUniform.y = THREE.MathUtils.lerp(mouseUniform.y, target.y, lerpFactor);

    material.uniforms.uScroll.value = THREE.MathUtils.lerp(
      material.uniforms.uScroll.value as number,
      scrollTargetRef.current,
      lerpFactor,
    );
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry ref={geometryRef} args={[2, 2]} />
      <shaderMaterial
        key={HERO_FRAGMENT_SHADER}
        ref={materialRef}
        toneMapped={false}
        depthWrite={false}
        depthTest={false}
        uniforms={initialUniforms}
        vertexShader={HERO_VERTEX_SHADER}
        fragmentShader={HERO_FRAGMENT_SHADER}
      />
    </mesh>
  );
}

/**
 * Single active WebGL Hero canvas rendering frosted noise gradient,
 * centered volumetric Light Beam, variable Halftone cluster, off-screen GPU pause,
 * and lightweight CSS fallback.
 */
export function HeroAuroraCanvas() {
  const capability = useDeviceCapability();
  const { isNightMode } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const scrollTargetRef = useRef<number>(0);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [isTabActive, setIsTabActive] = useState<boolean>(true);

  useEffect(() => {
    if (capability.webglTier === 'fallback') {
      return;
    }

    const container = containerRef.current;
    const observer =
      container && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) {
                setIsVisible(entry.isIntersecting);
              }
            },
            { threshold: 0.01 },
          )
        : null;

    if (observer && container) {
      observer.observe(container);
    }

    const onVisibilityChange = () => {
      setIsTabActive(document.visibilityState === 'visible');
    };

    const onPointerMove = (event: PointerEvent) => {
      const nx = event.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ny = 0.5 - event.clientY / Math.max(window.innerHeight, 1);
      pointerTargetRef.current = { x: nx, y: ny };
    };

    const onScroll = () => {
      const maxHeroScroll = Math.max(window.innerHeight, 1);
      scrollTargetRef.current = Math.min(window.scrollY / maxHeroScroll, 1.25);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    onScroll();

    return () => {
      observer?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [capability.webglTier]);

  if (capability.webglTier === 'fallback') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden bg-transparent"
      >
        {/* Mesh gradient aligned with FooterAtmosphere */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: isNightMode
              ? 'radial-gradient(ellipse 48% 58% at 60% 50%, rgba(72, 177, 234, 0.22) 0%, rgba(21, 126, 183, 0.28) 38%, rgba(5, 32, 46, 0.45) 68%, transparent 92%), radial-gradient(ellipse 66% 52% at 54% 62%, rgba(59, 119, 153, 0.30) 0%, rgba(4, 22, 32, 0.58) 54%, transparent 86%)'
              : 'radial-gradient(ellipse 48% 58% at 60% 50%, rgba(72, 177, 234, 0.32) 0%, rgba(137, 192, 224, 0.34) 40%, transparent 82%), linear-gradient(180deg, #E6F0F6 0%, #F4F7F9 100%)',
          }}
        />
        {/* Focused -16deg light beam aligned with FooterAtmosphere */}
        <div
          className={`absolute top-[4%] left-[38%] h-[118%] w-[42%] -rotate-[16deg] blur-3xl ${
            isNightMode ? 'opacity-[0.34] mix-blend-screen' : 'opacity-[0.26]'
          }`}
          style={{
            backgroundImage: isNightMode
              ? 'linear-gradient(90deg, transparent 0%, rgba(21, 126, 183, 0.38) 22%, rgba(72, 177, 234, 0.90) 50%, rgba(118, 197, 239, 0.95) 54%, transparent 100%)'
              : 'linear-gradient(90deg, transparent 0%, rgba(137, 192, 224, 0.36) 24%, rgba(72, 177, 234, 0.58) 50%, transparent 100%)',
          }}
        />
        {/* Subtle 7px halftone micro-dots matching FooterAtmosphere */}
        <div
          className={`absolute inset-0 ${isNightMode ? 'opacity-[0.20]' : 'opacity-[0.16]'}`}
          style={{
            backgroundImage: isNightMode
              ? 'radial-gradient(circle, rgba(118, 197, 239, 0.68) 1px, transparent 1.15px)'
              : 'radial-gradient(circle, rgba(31, 93, 128, 0.45) 1px, transparent 1.15px)',
            backgroundSize: '7px 7px',
            transform: 'rotate(-6deg) scale(1.06)',
            maskImage:
              'radial-gradient(ellipse 46% 52% at 60% 50%, black 12%, rgba(0, 0, 0, 0.45) 48%, transparent 84%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 46% 52% at 60% 50%, black 12%, rgba(0, 0, 0, 0.45) 48%, transparent 84%)',
          }}
        />
      </div>
    );
  }

  const dpr: [number, number] =
    capability.webglTier === 'reduced' ? [1, 1.25] : [1, 1.5];
  const shouldRender = isVisible && isTabActive;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <Canvas
        dpr={dpr}
        frameloop={shouldRender ? 'always' : 'never'}
        flat
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0, 1], near: 0.1, far: 10 }}
      >
        <AuroraShaderPlane
          key={HERO_FRAGMENT_SHADER}
          pointerTargetRef={pointerTargetRef}
          scrollTargetRef={scrollTargetRef}
          isReducedTier={capability.webglTier === 'reduced'}
          isNightMode={isNightMode}
        />
      </Canvas>
    </div>
  );
}
