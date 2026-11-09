/**
 * Design tokens. One warm, restrained editorial palette with a dark forest green
 * primary and an amber accent, expressed twice (light / dark) behind one shape so
 * components never branch on the scheme themselves.
 */

export interface Palette {
  scheme: 'light' | 'dark';
  canvas: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primarySoft: string;
  primaryText: string;
  accent: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  neutralSoft: string;
  overlay: string;
  chartTrack: string;
}

export const lightPalette: Palette = {
  scheme: 'light',
  canvas: '#F7F4EE',
  surface: '#FFFDF9',
  surfaceAlt: '#F1EDE4',
  border: '#E4DFD3',
  borderStrong: '#CFC8B8',
  text: '#1C1C1A',
  textMuted: '#6B6B64',
  textInverse: '#F7F4EE',
  primary: '#1E3A2F',
  primarySoft: '#DDE7E1',
  primaryText: '#F7F4EE',
  accent: '#C8871B',
  accentSoft: '#F6E7C9',
  success: '#2F6B4F',
  successSoft: '#DCEBE2',
  warning: '#9A6212',
  warningSoft: '#F7E8CC',
  danger: '#A33A2B',
  dangerSoft: '#F6DED9',
  neutralSoft: '#E8E4D9',
  overlay: 'rgba(28,28,26,0.45)',
  chartTrack: '#EAE5DA',
};

export const darkPalette: Palette = {
  scheme: 'dark',
  canvas: '#131614',
  surface: '#1B201D',
  surfaceAlt: '#232925',
  border: '#2E3531',
  borderStrong: '#424A45',
  text: '#F0EDE5',
  textMuted: '#9EA49E',
  textInverse: '#131614',
  primary: '#8FC7A8',
  primarySoft: '#223029',
  primaryText: '#0F1512',
  accent: '#E0A733',
  accentSoft: '#3A2F17',
  success: '#7FC39B',
  successSoft: '#1F2F26',
  warning: '#E0A733',
  warningSoft: '#352B16',
  danger: '#E08374',
  dangerSoft: '#3A2320',
  neutralSoft: '#272D29',
  overlay: 'rgba(0,0,0,0.6)',
  chartTrack: '#262C28',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;

export const typography = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '700' },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  heading: { fontSize: 17, lineHeight: 23, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 21, fontWeight: '600' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 1.1 },
} as const;

/** Web layout is capped so the app reads like an app, not a stretched spreadsheet. */
export const CONTENT_MAX_WIDTH = 920;
export const WIDE_BREAKPOINT = 760;
