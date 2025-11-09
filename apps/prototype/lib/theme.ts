export const tokens = {
  colors: {
    primary: '#3B68FF',
    primarySoft: '#E8EEFF',
    accent: '#12B76A',
    warning: '#F79009',
    danger: '#D92D20',
    neutral900: '#0B1220',
    neutral700: '#344054',
    neutral500: '#667085',
    neutral200: '#EAECF0',
    surface: '#FFFFFF',
    surfaceMuted: '#F9FAFB',
  },
  typography: {
    display: { size: '40px', lineHeight: '48px', weight: 600 },
    h1: { size: '28px', lineHeight: '36px', weight: 600 },
    h2: { size: '22px', lineHeight: '30px', weight: 600 },
    body: { size: '16px', lineHeight: '24px', weight: 500 },
    small: { size: '14px', lineHeight: '20px', weight: 500 },
    mono: { size: '16px', lineHeight: '24px', weight: 500 },
  },
  spacing: {
    base: 4,
  },
  radius: {
    card: '12px',
    input: '8px',
    pill: '999px',
  },
};

export type Tokens = typeof tokens;


