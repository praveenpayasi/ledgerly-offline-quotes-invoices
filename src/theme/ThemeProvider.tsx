import { createContext, ReactNode, useContext, useMemo } from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';
import { ThemeMode } from '../domain/types';
import { darkPalette, lightPalette, Palette, radius, spacing, typography, WIDE_BREAKPOINT } from './tokens';

export interface Theme {
  palette: Palette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  isDark: boolean;
  /** True on tablets and desktop web, used to switch to two-column layouts. */
  isWide: boolean;
  width: number;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ mode, children }: { mode: ThemeMode; children: ReactNode }) {
  const system = useColorScheme();
  const { width } = useWindowDimensions();

  const value = useMemo<Theme>(() => {
    const resolved = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
    const palette = resolved === 'dark' ? darkPalette : lightPalette;
    return {
      palette,
      spacing,
      radius,
      typography,
      isDark: resolved === 'dark',
      isWide: width >= WIDE_BREAKPOINT,
      width,
    };
  }, [mode, system, width]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
