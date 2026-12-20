export type ExperienceCategory =
  | 'Academic'
  | 'Organization'
  | 'Project'
  | 'Community';

export interface Experience {
  readonly id: string;
  readonly indexLabel: string;
  readonly category: ExperienceCategory;
  readonly period: string;
  readonly title: string;
  readonly role: string;
  readonly summary: string;
  readonly tags: readonly string[];
  readonly actionHref?: string;
  readonly actionLabel?: string;
}

export const EXPERIENCES: readonly Experience[] = [
  {
    id: 'exp-unm',
    indexLabel: '01',
    category: 'Academic',
    period: '2025 - Present',
    title: 'Universitas Negeri Makassar (UNM)',
    role: 'B.Eng. Computer Engineering Student · Jurusan Teknik Informatika dan Komputer',
    summary:
      'Pursuing an undergraduate degree in Computer Engineering (Angkatan 2025), building foundations in systems engineering, web development, and interface design while committing to graduate on schedule and grow a real technical portfolio.',
    tags: ['Computer Engineering', 'Angkatan 2025', 'UNM'],
  },
  {
    id: 'exp-lpm-profesi',
    indexLabel: '02',
    category: 'Organization',
    period: '2026 - Present',
    title: 'LPM PROFESI UNM',
    role: 'Active Member',
    summary:
      'Joined Lembaga Pers Mahasiswa PROFESI UNM in 2026, contributing within the campus press organization while sharpening communication, team collaboration, and consistent creative execution through the end of term.',
    tags: ['Student Organization', 'LPM PROFESI UNM', 'Active Member'],
  },
  {
    id: 'exp-collab-projects',
    indexLabel: '03',
    category: 'Project',
    period: '2026',
    title: 'Collaborative Course Projects (Somna.ai & Group 02 Web Platform)',
    role: 'AI & Systems Architect / UI/UX Contributor',
    summary:
      'Contributed to Somna.ai: Sleep & Productivity AI Classifier (dual scikit-learn MLP architectures, input clipping, Likert-to-minute pipelines, Flask & Tailwind CSS) and took ownership of UI/UX design and interface systems on Team Project: Group 02 Web Platform (project-kel2-dap-pw-pl).',
    tags: ['Somna.ai', 'UI/UX Design', 'Python / scikit-learn', 'Team Collaboration'],
    actionHref: '#works',
    actionLabel: 'View in Selected Works',
  },
  {
    id: 'exp-gdgoc',
    indexLabel: '04',
    category: 'Community',
    period: '2025',
    title: 'GDGoC (Google Developer Group on Campus)',
    role: 'Community Member · UI/UX Learning Sessions',
    summary:
      'Participated in the campus developer community GDGoC and attended UI/UX learning sessions to broaden product design thinking, interface exploration, and collaborative learning within tech communities.',
    tags: ['GDGoC', 'UI/UX Class', 'Tech Community'],
  },
];
