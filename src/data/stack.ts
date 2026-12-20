import type { TechMarqueeIconId } from '../components/ui/TechMarqueeIcons';

export interface StackItem {
  readonly name: string;
  readonly detail: string;
}

export interface TechMarqueeItem {
  readonly id: TechMarqueeIconId;
  readonly label: string;
  readonly url: string;
}

export const TECH_MARQUEE_ITEMS: readonly TechMarqueeItem[] = [
  { id: 'react', label: 'React', url: 'https://react.dev' },
  { id: 'typescript', label: 'TypeScript', url: 'https://www.typescriptlang.org' },
  {
    id: 'javascript',
    label: 'JavaScript',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
  },
  { id: 'tailwind', label: 'Tailwind CSS', url: 'https://tailwindcss.com' },
  { id: 'gsap', label: 'GSAP', url: 'https://gsap.com' },
  { id: 'framer-motion', label: 'Framer Motion', url: 'https://motion.dev' },
  { id: 'chakra-ui', label: 'Chakra UI', url: 'https://chakra-ui.com' },
  {
    id: 'html5',
    label: 'HTML5',
    url: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
  },
  {
    id: 'css3',
    label: 'CSS3',
    url: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
  },
  { id: 'nodejs', label: 'Node.js', url: 'https://nodejs.org' },
  { id: 'express', label: 'Express.js', url: 'https://expressjs.com' },
  { id: 'socketio', label: 'Socket.IO', url: 'https://socket.io' },
  { id: 'postgresql', label: 'PostgreSQL', url: 'https://www.postgresql.org' },
  { id: 'supabase', label: 'Supabase', url: 'https://supabase.com' },
  { id: 'prisma', label: 'Prisma', url: 'https://www.prisma.io' },
  { id: 'php', label: 'PHP', url: 'https://www.php.net' },
  { id: 'mysql', label: 'MySQL', url: 'https://www.mysql.com' },
];

export interface StackGroup {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly items: readonly StackItem[];
}

export interface WorkflowStage {
  readonly step: string;
  readonly title: string;
  readonly description: string;
}

export const STACK_GROUPS: readonly StackGroup[] = [
  {
    id: 'frontend-core',
    title: 'Frontend & Type System',
    subtitle: 'Client-side architecture built with strict static typing',
    items: [
      { name: 'React', detail: 'Modular component composition & predictable rendering' },
      { name: 'TypeScript', detail: 'Strict mode without any for full type safety' },
      { name: 'Vite', detail: 'Fast ES-module bundling for lean production builds' },
      { name: 'Tailwind CSS', detail: 'Utility-first layout & structured design token mapping' },
    ],
  },
  {
    id: 'webgl-motion',
    title: '3D, Shaders & Motion',
    subtitle: 'Single-canvas WebGL visuals and controlled-lifecycle animation',
    items: [
      { name: 'Three.js / R3F', detail: 'Declarative scene graphs & custom GLSL shaders' },
      { name: '@react-three/drei', detail: 'Camera helpers, viewport sizing, and performance tuning' },
      { name: 'GSAP (@gsap/react)', detail: 'Scoped timelines & deterministic ScrollTrigger cleanup via useGSAP' },
      { name: 'Lenis', detail: 'Synchronized smooth scrolling with reduced-motion fallback' },
    ],
  },
  {
    id: 'systems-qa',
    title: 'Design, Systems & QA',
    subtitle: 'Editorial precision, automated verification, and engineering fundamentals',
    items: [
      { name: 'Playwright', detail: 'Automated desktop/mobile responsiveness & console verification' },
      { name: 'Lucide React', detail: 'Minimalist, consistent interface iconography' },
      {
        name: 'Python, NumPy & scikit-learn',
        detail: 'Procedural terminal shaders, data preprocessing, and MLP classification models',
      },
      {
        name: 'PHP, PDO & MySQL',
        detail: 'Server-side operational platforms and transaction workflows with Chart.js analytics',
      },
    ],
  },
];

export const WORKFLOW_STAGES: readonly WorkflowStage[] = [
  {
    step: '01',
    title: 'Specification',
    description:
      'Define visual direction, typed data contracts, performance budgets, and technical guardrails.',
  },
  {
    step: '02',
    title: 'Architecture Plan',
    description:
      'Separate concerns cleanly across canvas, sections, ui, data, and hooks layers before writing code.',
  },
  {
    step: '03',
    title: 'Implementation',
    description:
      'Build strict TypeScript modules with deterministic resource disposal and scoped animations.',
  },
  {
    step: '04',
    title: 'Verification',
    description:
      'Validate type checks, production builds, responsive breakpoints, and zero browser console errors.',
  },
];
