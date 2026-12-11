import '@/lib/local-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import { darkColors, lightColors, tonesFor, type Colors, type Tones } from './theme';

export type Scheme = 'light' | 'dark';
type Theme = { scheme: Scheme; colors: Colors; tones: Tones; setScheme: (s: Scheme) => void };

const KEY = 'theme';
const THEMES = {
  light: { colors: lightColors, tones: tonesFor(lightColors) },
  dark: { colors: darkColors, tones: tonesFor(darkColors) },
};

const ThemeContext = createContext<Theme | null>(null);

function readScheme(): Scheme {
  try {
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

/** Light or Dark (Light by default), saved on this device. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [scheme, setState] = useState<Scheme>(readScheme);

  useEffect(() => {
    // Scrollbars and native <select> menus follow the page's scheme.
    if (Platform.OS === 'web') document.documentElement.style.colorScheme = scheme;
  }, [scheme]);

  const value = useMemo<Theme>(() => ({
    scheme,
    ...THEMES[scheme],
    setScheme: (s) => {
      setState(s);
      try {
        localStorage.setItem(KEY, s);
      } catch {
        // Not saved; the choice still applies until reload.
      }
    },
  }), [scheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme outside ThemeProvider');
  return theme;
}

type NamedStyles<T> = { [K in keyof T]: ViewStyle | TextStyle | ImageStyle };

/** Module-level styles that depend on the palette: built once per scheme. */
export function makeStyles<T extends NamedStyles<T>>(build: (c: Colors) => T) {
  const cache: Partial<Record<Scheme, T>> = {};
  return () => {
    const { scheme, colors } = useTheme();
    return (cache[scheme] ??= StyleSheet.create(build(colors)));
  };
}
