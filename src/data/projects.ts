export type ProjectCategory =
  | 'Web Development'
  | 'UI/UX & Visual Design'
  | 'Computer Engineering'
  | 'AI & Machine Learning'
  | 'Creative Computing';

export interface Project {
  readonly id: string;
  readonly title: string;
  readonly year: string;
  readonly role: string;
  readonly category: ProjectCategory;
  readonly summary: string;
  readonly challenge: string;
  readonly stack: readonly string[];
  readonly liveUrl: string | null;
  readonly repoUrl: string | null;
}

export const PROJECTS: readonly Project[] = [
  {
    id: 'ascii-art',
    title: 'ASCII Art: Procedural Terminal Visualizers',
    year: '2026',
    role: 'Creator & Developer',
    category: 'Creative Computing',
    summary:
      'Creative coding laboratory exploring procedural computational art and real-time monospaced ASCII visualizers rendered purely from scalar math and energy fields.',
    challenge:
      'Calculating dynamic lighting, radial shockwaves, fluid convection, and multi-pass CRT phosphor bloom per frame using vectorized NumPy arrays and Pygame-CE without external image textures.',
    stack: ['Python', 'NumPy', 'Pygame-CE', 'Procedural Math'],
    liveUrl: null,
    repoUrl: 'https://github.com/EdillNah/ASCII-Art',
  },
  {
    id: 'mappaservice',
    title: 'MappaService: Workshop Management System',
    year: '2026',
    role: 'Solo Developer & UI Designer',
    category: 'Web Development',
    summary:
      'Integrated workshop management platform digitizing vehicle intake, mechanic assignment, diagnostics, spare-part stock allocation, cashier billing, and owner financial analytics.',
    challenge:
      'Structuring multi-stage service status lifecycles, automatic inventory deduction, multi-method payment calculation (Cash & QRIS), and 30-day revenue/profit charts in PHP Native & PDO.',
    stack: ['PHP Native', 'PDO / MySQL', 'Chart.js', 'Dark UI'],
    liveUrl: null,
    repoUrl: 'https://github.com/EdillNah/mappaservice-workshop-management',
  },
  {
    id: 'somna-ai',
    title: 'Somna.ai: Sleep & Productivity AI Classifier',
    year: '2026',
    role: 'AI & Systems Architect',
    category: 'AI & Machine Learning',
    summary:
      'AI-assisted screening web app analyzing six sleep and lifestyle habits through neural network models to predict productivity tiers and early insomnia indicators inline.',
    challenge:
      'Designing dual scikit-learn MLP architectures, input clipping and Likert-to-minute conversion pipelines, and a guarded retraining workflow reading from anonymized user history.',
    stack: ['Python', 'scikit-learn', 'Flask', 'Tailwind CSS'],
    liveUrl: null,
    repoUrl: 'https://github.com/inirifyy/Somna.ai',
  },
  {
    id: 'project-kel2-dap-pw-pl',
    title: 'Team Project: Group 02 Web Platform',
    year: '2026',
    role: 'Team Member (UI/UX Design)',
    category: 'UI/UX & Visual Design',
    summary:
      'Collaborative team web engineering project (project-kel2-dap-pw-pl) focused on UI/UX architecture and responsive interface execution (private team repository).',
    challenge:
      'Designing consistent user journeys and visual interface components aligned with team software requirements.',
    stack: ['UI/UX Design', 'Interface Systems', 'Team Collaboration'],
    liveUrl: null,
    repoUrl: 'https://github.com/rnfaiz/project-kel2-dap-pw-pl',
  },
];
