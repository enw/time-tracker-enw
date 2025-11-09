import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#3B68FF',
        primarySoft: '#E8EEFF',
        accent: '#12B76A',
        warning: '#F79009',
        danger: '#D92D20',
        surface: '#FFFFFF',
        surfaceMuted: '#F9FAFB',
        neutral: {
          900: '#0B1220',
          700: '#344054',
          500: '#667085',
          200: '#EAECF0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'SF Pro Text', 'system-ui'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        input: '8px',
        pill: '999px',
      },
      boxShadow: {
        card: '0 12px 32px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;


