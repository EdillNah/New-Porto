import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#141414',
        surface: '#1B1B1B',
        accent: '#3b7799',
        hero: {
          void: '#041620',
          surface: '#05202e',
          deep: '#157eb7',
          primary: '#1b9ee4',
          bright: '#48b1ea',
          highlight: '#76c5ef',
        },
        ink: {
          primary: '#F5F5F5',
          secondary: '#A8B0B8',
        },
      },
      fontFamily: {
        display: ['Unbounded', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        typewriter: [
          'Chakra Petch',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
    },
  },
};

export default config;
