import type { TextStyle } from 'react-native';

export const colors = {
  background: '#F6F4EE',
  surface: '#FFFFFF',
  surfaceMuted: '#EFECE4',
  border: '#E3DED2',
  text: '#1B1A17',
  textMuted: '#6A665D',
  primary: '#1F6F5C',
  primaryPressed: '#185747',
  onPrimary: '#FFFFFF',
  danger: '#B3261E',

  // Map semantics: visited / unexplored / recommended
  visited: '#1F6F5C',
  visitedFill: 'rgba(31, 111, 92, 0.16)',
  visitedStroke: 'rgba(31, 111, 92, 0.45)',
  recommended: '#E0703F',
  route: '#2B59C3',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { sm: 8, md: 14, lg: 20, pill: 999 } as const;

export const typography = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '700', letterSpacing: -0.5 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.3 },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  stat: { fontSize: 28, lineHeight: 32, fontWeight: '700', letterSpacing: -0.5 },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
} as const;
