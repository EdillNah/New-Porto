---
name: portfolio-guardrails
description: >-
  Mandatory architectural, stack, workflow, aesthetic, performance, and
  anti-hallucination guardrails for this portfolio website project. Activate
  on every session and task involving planning, UI, styling, 3D/WebGL, motion,
  data, or testing in this repository.
---

# Portfolio Project Guardrails

Enforce every rule below without exception. Deviating from the locked stack or adding unapproved dependencies is forbidden unless explicitly authorized by the user.

## 1. Mandatory Orchestration & Skill Routing

- **Workflow (`superpowers`):** Follow `spec -> plan -> implement -> verify`. Never write non-trivial code or multi-file changes before defining a concise spec and plan.
- **Design & Aesthetics (`Craftwork Design Skill / MCP` + `antislop`):** Consult Craftwork taste rules and `README.md` direction before designing UI. On every UI, copywriting, or code-comment task, load `antislop` alongside `antislop-ui`, `antislop-copywriting`, `antislop-human`, `antislop-layoutmobile`, and `antislop-code` (enforce Hard Gates: no generic Inter/Roboto defaults, no cheap purple/neon gradients, no bland 3-column feature card grids, no em dashes (`—`) or buzzwords in UI copy, WCAG AA contrast, keyboard focus rings, >=44px mobile tap targets, zero dead controls, and run the Delivery Gate before finishing).
- **Motion (`gsap-core`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-plugins`, `gsap-performance` + Framer/Motion Skill Catalog):** Before designing new animations, inspect any installed Framer Motion / Motion skill (if present in `.agents/skills` or `.gemini/config/skills`) to browse its list of available animations and transitions, then implement them cleanly with our locked `gsap` + `@gsap/react` (`useGSAP` with `scope` and `gsap.matchMedia()`) stack unless installing `framer-motion` is explicitly authorized. Never leak tweens, timelines, or `ScrollTrigger` instances.
- **3D & WebGL (`threejs-react-three-fiber`, `threejs-fundamentals`, `threejs-performance`, `threejs-*`):** Use modern R3F/Three.js APIs and performance patterns (memoization, DPR clamping `[1, 1.5]`, `frameloop` pause when off-screen or hidden, `useLayoutEffect` + `gl.render` sync on theme changes).
- **QA & Verification (`webapp-testing`):** After completing any significant UI section or interactive feature, run `npx tsc --noEmit`, `npm run lint` (`oxlint`), `npm run build`, and Playwright verification (`tests/verify_portfolio.py`) across desktop, tablet, and mobile viewports with zero console/runtime errors.

## 2. Locked Tech Stack & Design Tokens

Do NOT install, swap, or mix unapproved libraries without explicit user permission.

- **Core:** Vite + React + TypeScript (`"strict": true`). `any` is strictly forbidden; use `unknown` + narrowing or explicit interfaces.
- **Language & Copy:** All visible UI text, `<html lang="en">`, and static copy in `src/data/*.ts` MUST be in English unless explicitly changed by the user.
- **Styling & Locked Tokens:** Tailwind CSS v4 utility classes only; custom CSS is allowed **only** in `src/index.css` for CSS theme variables, Lenis base styles, and `::view-transition-*(root)` wave rules (mirrored in `tailwind.config.ts`).
  - **Token Naming Guardrail:** Map `--bg-base` to `--color-canvas` (`bg-canvas`), NEVER `--color-base`, so `.text-base` / `.sm:text-base` font-size utilities never collide with color utilities.
  - **Night Mode (`[data-theme="night"]`, default):** `--bg-base: #141414`, `--bg-surface: #0e2838`, `--border-hairline: rgba(143, 215, 251, 0.11)`, `--accent-primary: #1b6d96`, `--text-accent-ui: #8fd7fb`, primary text `#F5F5F5`, secondary text `#A8B0B8`, Hero WebGL shader `#141414` / `#0e2838` / `#0b5377` / `#1b6d96` / `#3b7799` / `#8fd7fb`.
  - **Light / Day Mode (`[data-theme="light"]`):** `--bg-base: #F4F7F9`, `--bg-surface: #E6F0F6`, `--border-hairline: rgba(31, 93, 128, 0.14)`, `--accent-primary: #1b6d96`, `--text-accent-ui: #1F5D80`, primary text `#111A22`, secondary text `#475868`.
  - **Locked Fonts:** `Unbounded` (`font-display`: Hero upright `"Aidil"` + bold italic `"Al Qadri Az"`, section titles, and single-row marquee), `Manrope` (`font-sans`: body), `JetBrains Mono` (`font-mono`: indices, tags, labels), (`Chakra Petch` kept configured in `font-typewriter`).
- **3D Engine:** `three`, `@react-three/fiber`, `@react-three/drei`.
- **Motion & Scroll:** `gsap`, `@gsap/react`, `lenis`. **FORBIDDEN:** installing or mixing `framer-motion`.
- **Icons:** `lucide-react` (inline minimal SVG only for brand marks missing from `lucide-react`).
- **Data Layer:** Static typed modules in `src/data/*.ts`. **FORBIDDEN:** adding a backend, database, API server, or external CMS unless explicitly requested.

## 3. Performance & Architecture Guardrails

- **WebGL Budget:** Maximum **1 active WebGL `<Canvas>`** per viewport (`HeroAuroraCanvas.tsx`: `#0b5377` luminous orbs with left-side clustering, randomized non-bracket SDF glyphs `0 1 A E X S 7 4 C 8 + :`, sRGB film grain, and CSS radial fallback for reduced/low-end devices).
- **Global Film Grain Layering:** Render full-page analog TV noise via `GlobalTvGrain.tsx` (SVG `fractalNoise` + `mix-blend-overlay` directly over `bg-canvas` inside the same container stacking context) while keeping lower sections `bg-transparent`. Do NOT add a second WebGL canvas or break `mix-blend-overlay` stacking isolation.
- **Theme Wave Transition:** Night/Day toggle triggers circular `clip-path` View Transitions from button `(x, y)` paired with `ThemeWaveOverlay.tsx` GSAP ripple crest and instant Hero shader `useLayoutEffect` re-render.
- **Cleanup:** Dispose custom Three.js geometries and shader materials, and revert/kill GSAP animations and `ScrollTrigger` instances on unmount.
- **Modular Structure:** Strictly separate concerns by directory:
  - `src/components/ui/` — Reusable primitives & design-system components
  - `src/components/sections/` — Page sections & layout compositions
  - `src/components/canvas/` — Three.js / R3F scenes, meshes, and shaders only
  - `src/data/` — Static typed content & domain models (`*.ts`)
  - `src/hooks/` — Custom React hooks (Lenis, theme wave, editorial reveal, device capability)

## 4. Strict Anti-Hallucination Rule

- Never invent personal bio details, work history, metrics, testimonials, project descriptions, or asset URLs.
- If required copywriting, personal data, or assets are missing from `README.md` or `src/data/*.ts`, insert explicit `TODO:` placeholders or ask the user before proceeding.

## 5. Execution Speed & Auto-Allow Command Hygiene

- **Direct Workspace Execution (No Redundant Verification Prompts):** Execute explicit user requests and workspace-scoped commands (`npx`, `npm`, `node`, `tests/verify_portfolio.py`) directly end-to-end without stopping to ask the user for confirmation.
- **Exception for Sensitive Personal Folders:** Always pause and ask explicit user permission BEFORE reading, moving, modifying, or deleting files in important personal/system directories outside this workspace (such as `Pictures`, `Documents`, `Desktop`, `Downloads`, or system/user-profile folders outside the repo).
- **Auto-Allow & Prefix-Matchable Command Shapes:** Always run build, typecheck, and lint commands inside the default sandbox (`BypassSandbox: false`) and pack all same-turn file writes into a single `agy-fast_fast/apply_edits` batch so host prompts occur at most once per phase rather than per file. Keep commands literal and prefix-matchable (no `$VAR`, `$(...)`, or wrapper binaries) so host `Always Allow` prefix matching applies cleanly.
- **Host Permission Prompts Boundary:** Instructions in `SKILL.md` govern agent behavior only and cannot override the Antigravity CLI host tool-approval dialog (`Allow calling this tool?`). To persist auto-approval across sessions for tools such as `agy-fast_fast/apply_edits` or `run_command`, the user must select **Option 3 (`Yes, and always allow ... (Persist to settings.json)`)** once at the host prompt (or configure allowed tools directly in `settings.json`).
