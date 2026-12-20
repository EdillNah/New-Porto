import type { ReactNode } from 'react';

export type TechMarqueeIconId =
  | 'react'
  | 'typescript'
  | 'javascript'
  | 'tailwind'
  | 'gsap'
  | 'framer-motion'
  | 'chakra-ui'
  | 'html5'
  | 'css3'
  | 'nodejs'
  | 'express'
  | 'socketio'
  | 'postgresql'
  | 'supabase'
  | 'prisma'
  | 'php'
  | 'mysql';

const ICON_RENDERERS: Record<TechMarqueeIconId, () => ReactNode> = {
  react: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <circle cx="14" cy="14" r="2.2" fill="currentColor" />
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <ellipse cx="14" cy="14" rx="11" ry="4.3" />
        <ellipse cx="14" cy="14" rx="11" ry="4.3" transform="rotate(60 14 14)" />
        <ellipse cx="14" cy="14" rx="11" ry="4.3" transform="rotate(120 14 14)" />
      </g>
    </svg>
  ),
  typescript: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3 3 H25 V25 H3 Z M7.5 12.2 H15 V14.2 H12.4 V22 H10.1 V14.2 H7.5 Z M22.6 14.1 C22.1 12.9 20.9 12.1 19 12.1 C16.9 12.1 15.6 13.2 15.6 14.8 C15.6 16.5 16.9 17.2 18.8 17.6 C20.3 17.9 20.8 18.3 20.8 19.1 C20.8 19.9 20 20.3 18.9 20.3 C17.7 20.3 16.9 19.8 16.4 18.8 L14.7 19.9 C15.4 21.4 16.9 22.2 19 22.2 C21.5 22.2 23 20.9 23 18.9 C23 17.2 21.7 16.3 19.6 15.9 C18.2 15.6 17.8 15.3 17.8 14.7 C17.8 14.1 18.3 13.8 19.1 13.8 C20 13.8 20.6 14.2 21 15 Z"
      />
    </svg>
  ),
  javascript: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3 3 H25 V25 H3 Z M12.3 12.2 H14.5 V18.8 C14.5 21 13.3 22.2 11.1 22.2 C9.6 22.2 8.5 21.5 7.9 20.3 L9.7 19.2 C10.1 19.8 10.5 20.2 11.2 20.2 C11.9 20.2 12.3 19.7 12.3 18.6 Z M22.9 14.1 C22.4 12.9 21.2 12.1 19.3 12.1 C17.2 12.1 15.9 13.2 15.9 14.8 C15.9 16.5 17.2 17.2 19.1 17.6 C20.6 17.9 21.1 18.3 21.1 19.1 C21.1 19.9 20.3 20.3 19.2 20.3 C18 20.3 17.2 19.8 16.7 18.8 L15 19.9 C15.7 21.4 17.2 22.2 19.3 22.2 C21.8 22.2 23.3 20.9 23.3 18.9 C23.3 17.2 22 16.3 19.9 15.9 C18.5 15.6 18.1 15.3 18.1 14.7 C18.1 14.1 18.6 13.8 19.4 13.8 C20.3 13.8 20.9 14.2 21.3 15 Z"
      />
    </svg>
  ),
  tailwind: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <path
        fill="currentColor"
        d="M14 6.5 C10.4 6.5 8.1 8.3 7.2 11.9 C8.5 10.1 10.1 9.4 11.9 9.9 C12.9 10.2 13.7 10.9 14.5 11.8 C15.8 13.1 17.4 14.7 20.8 14.7 C24.4 14.7 26.7 12.9 27.6 9.3 C26.3 11.1 24.7 11.8 22.9 11.3 C21.9 11 21.1 10.3 20.3 9.4 C19 8.1 17.4 6.5 14 6.5 Z M7.2 14.7 C3.6 14.7 1.3 16.5 0.4 20.1 C1.7 18.3 3.3 17.6 5.1 18.1 C6.1 18.4 6.9 19.1 7.7 20 C9 21.3 10.6 22.9 14 22.9 C17.6 22.9 19.9 21.1 20.8 17.5 C19.5 19.3 17.9 20 16.1 19.5 C15.1 19.2 14.3 18.5 13.5 17.6 C12.2 16.3 10.6 14.7 7.2 14.7 Z"
      />
    </svg>
  ),
  gsap: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      {/* Superhero figure with flowing cape inspired by GSAP sock mascot */}
      <circle cx="15" cy="6.2" r="2.1" fill="currentColor" />
      <path
        fill="currentColor"
        d="M12.2 8.8 L18.2 8.8 L22.2 12.2 L20.4 13.8 L17.6 11.6 L16.6 17.4 L19.6 24.8 L17 25.4 L14.5 19.2 L12.2 25.4 L9.8 24.8 L12.4 17.2 L13 11.4 L8.6 14.6 C6.2 16.4 4.2 15.6 3.5 13.2 C5.6 12.8 8.8 10.8 12.2 8.8 Z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        d="M11.6 10.5 C7.8 11.8 5.2 15.6 5.2 20.6 L9.6 18.8"
      />
    </svg>
  ),
  'framer-motion': () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <path
        fill="currentColor"
        d="M6 3.5 H22 V10.5 H14 Z M6 10.5 H14 L22 17.5 H6 Z M6 17.5 H14 V24.5 Z"
      />
    </svg>
  ),
  'chakra-ui': () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <path
        fill="currentColor"
        d="M15.6 2.5 L6.8 13.8 H13.8 L10.2 25.5 L21.6 13.2 H14.5 L18.6 2.5 Z"
      />
    </svg>
  ),
  html5: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4.2 3 H23.8 L22 22.8 L14 25.2 L6 22.8 Z M9.1 7.6 L9.7 14.3 H15.8 L15.5 17.3 L14 17.8 L12.5 17.3 L12.4 15.7 H9.9 L10.2 19.3 L14 20.5 L17.8 19.3 L18.4 12 H11.9 L11.7 10 H18.6 L18.9 7.6 Z"
      />
    </svg>
  ),
  css3: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <path
        fill="currentColor"
        d="M5 3 H19.5 L23 6.5 V25 H5 Z M11.4 14.6 C9.6 14.6 8.4 15.8 8.4 17.8 C8.4 19.8 9.6 21 11.4 21 C12.6 21 13.4 20.4 13.8 19.4 L12.4 18.8 C12.2 19.3 11.8 19.6 11.3 19.6 C10.4 19.6 9.9 18.9 9.9 17.8 C9.9 16.7 10.4 16 11.3 16 C11.8 16 12.2 16.3 12.4 16.8 L13.8 16.2 C13.4 15.2 12.6 14.6 11.4 14.6 Z M16.4 14.6 C15.1 14.6 14.3 15.3 14.3 16.3 C14.3 17.3 15 17.8 16.2 18.1 C17 18.3 17.3 18.6 17.3 19 C17.3 19.5 16.9 19.8 16.3 19.8 C15.7 19.8 15.3 19.5 15 18.9 L13.9 19.7 C14.4 20.6 15.3 21 16.4 21 C17.9 21 18.8 20.2 18.8 19 C18.8 17.9 18.1 17.4 16.9 17 C16.1 16.8 15.8 16.6 15.8 16.2 C15.8 15.8 16.1 15.6 16.5 15.6 C17 15.6 17.3 15.9 17.5 16.3 L18.6 15.6 C18.2 14.9 17.4 14.6 16.4 14.6 Z M21.4 14.6 C20.1 14.6 19.3 15.3 19.3 16.3 C19.3 17.3 20 17.8 21.2 18.1 C22 18.3 22.3 18.6 22.3 19 C22.3 19.5 21.9 19.8 21.3 19.8 C20.7 19.8 20.3 19.5 20 18.9 L18.9 19.7 C19.4 20.6 20.3 21 21.4 21 C22.9 21 23.8 20.2 23.8 19 C23.8 17.9 23.1 17.4 21.9 17 C21.1 16.8 20.8 16.6 20.8 16.2 C20.8 15.8 21.1 15.6 21.5 15.6 C22 15.6 22.3 15.9 22.5 16.3 L23.6 15.6 C23.2 14.9 22.4 14.6 21.4 14.6 Z"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  ),
  nodejs: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <polygon
        points="14,2.5 24,8.2 24,19.8 14,25.5 4,19.8 4,8.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        fill="currentColor"
        d="M11.6 10.2 H13.3 V16.2 C13.3 17.9 12.3 18.8 10.7 18.8 C9.6 18.8 8.8 18.3 8.4 17.4 L9.7 16.5 C10 17 10.3 17.3 10.8 17.3 C11.4 17.3 11.6 16.9 11.6 16 Z M19.4 11.7 C19 10.7 18.1 10.1 16.8 10.1 C15.2 10.1 14.2 11 14.2 12.3 C14.2 13.7 15.2 14.2 16.6 14.5 C17.7 14.8 18.1 15 18.1 15.7 C18.1 16.3 17.5 16.6 16.7 16.6 C15.8 16.6 15.2 16.2 14.9 15.5 L13.6 16.4 C14.1 17.5 15.2 18.1 16.8 18.1 C18.7 18.1 19.8 17.1 19.8 15.6 C19.8 14.2 18.8 13.6 17.2 13.2 C16.2 13 15.9 12.8 15.9 12.2 C15.9 11.8 16.3 11.5 16.9 11.5 C17.6 11.5 18 11.8 18.3 12.4 Z"
      />
    </svg>
  ),
  express: () => (
    <svg viewBox="0 0 36 28" className="h-7 w-9" aria-hidden="true">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M16.5 14.5 H5.5 C5.5 10.8 8 8.4 11.2 8.4 C14.3 8.4 16.5 10.6 16.5 13.8 V14.5 Z" />
        <path d="M5.5 14.5 C5.5 18 8 20.2 11.4 20.2 C13.5 20.2 15.1 19.3 16 18" />
        <line x1="20.5" y1="8.8" x2="30.5" y2="20" />
        <line x1="30.5" y1="8.8" x2="20.5" y2="20" />
      </g>
    </svg>
  ),
  socketio: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <circle
        cx="14"
        cy="14"
        r="10.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        fill="currentColor"
        d="M15.8 7.5 L9.4 14.8 H14.2 L12.2 20.5 L18.6 13.2 H13.8 Z"
      />
    </svg>
  ),
  postgresql: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      {/* Stylized elephant head & trunk */}
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19.8 18.8 C22.5 17.5 24 14.5 24 11.4 C24 7.3 20.7 4.5 16.6 4.5 C15.2 4.5 14.2 5 14 5.2 C13.8 5 12.8 4.5 11.4 4.5 C7.3 4.5 4 7.3 4 11.4 C4 14.5 5.5 17.5 8.2 18.8" />
        <path d="M9.8 14.2 C9.8 10.6 11.7 8.4 14 8.4 C16.3 8.4 18.2 10.6 18.2 14.2 C18.2 16.6 17.1 18.2 15.8 19.2 V22.4 C15.8 24 14.6 25 13.4 24.7 C12.5 24.4 12.1 23.5 12.2 22.6" />
        <path d="M12.2 19.2 C10.9 18.2 9.8 16.6 9.8 14.2" />
        <circle cx="12.2" cy="12.4" r="0.7" fill="currentColor" stroke="none" />
        <circle cx="15.8" cy="12.4" r="0.7" fill="currentColor" stroke="none" />
      </g>
    </svg>
  ),
  supabase: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <path
        fill="currentColor"
        d="M15.8 2.8 C16.5 2.8 16.9 3.6 16.5 4.2 L12.4 11.6 H21.6 C22.9 11.6 23.6 13.1 22.7 14.1 L12.8 25.1 C12 25.9 10.6 25.2 10.9 24.1 L13.4 15.6 H6.2 C5 15.6 4.3 14.2 5.1 13.2 L14.8 3.2 C15.1 2.9 15.4 2.8 15.8 2.8 Z"
      />
    </svg>
  ),
  prisma: () => (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      >
        <path d="M14.3 3.4 L23.5 19.8 L14 24.6 L4.8 19.2 Z" />
        <line x1="14.3" y1="3.4" x2="14" y2="24.6" />
      </g>
    </svg>
  ),
  php: () => (
    <svg viewBox="0 0 38 28" className="h-7 w-10" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M19 5 C29 5 36.5 9 36.5 14 C36.5 19 29 23 19 23 C9 23 1.5 19 1.5 14 C1.5 9 9 5 19 5 Z M9.6 11.4 L8.4 17.8 H10 L10.4 15.8 H11.9 C13.5 15.8 14.6 14.9 14.9 13.4 C15.1 12.1 14.2 11.4 12.7 11.4 Z M11.7 12.7 C12.6 12.7 13.2 13 13.1 13.6 C13 14.3 12.4 14.6 11.5 14.6 H10.6 L11 12.7 Z M16.4 9.5 L14.8 17.8 H16.4 L17.1 14.2 C17.2 13.4 17.7 12.9 18.4 12.9 C19 12.9 19.2 13.3 19 14.1 L18.3 17.8 H19.9 L20.7 13.7 C21 12.1 20.2 11.3 18.8 11.3 C18 11.3 17.4 11.6 17 12 L17.5 9.5 Z M22.9 11.4 L21.7 17.8 H23.3 L23.7 15.8 H25.2 C26.8 15.8 27.9 14.9 28.2 13.4 C28.4 12.1 27.5 11.4 26 11.4 Z M25 12.7 C25.9 12.7 26.5 13 26.4 13.6 C26.3 14.3 25.7 14.6 24.8 14.6 H23.9 L24.3 12.7 Z"
      />
    </svg>
  ),
  mysql: () => (
    <svg viewBox="0 0 40 28" className="h-7 w-10" aria-hidden="true">
      {/* Dolphin leap silhouette + compact MySQL mark */}
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.5 11.5 C19.8 6.8 26.5 4.8 32.5 7.4 C30.5 7.6 29.4 8.2 28.8 9 C30.8 9.6 32.4 10.7 33.4 12.2 C30.6 11.2 28.2 11.5 26.4 12.6 C27.2 13.6 27.8 14.7 28.2 15.8 C25.8 13.7 22.8 12.5 19.6 13"
      />
      <text
        x="3"
        y="22.5"
        fill="currentColor"
        fontFamily="Manrope, sans-serif"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="-0.2"
      >
        MySQL
      </text>
    </svg>
  ),
};

/**
 * Renders a crisp monochrome SVG badge for the tech stack marquee.
 */
export function TechMarqueeIcon({ id }: { readonly id: TechMarqueeIconId }) {
  return ICON_RENDERERS[id]();
}
