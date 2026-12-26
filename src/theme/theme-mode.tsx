import { CssBaseline, ThemeProvider } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import type { PaletteMode } from '@mui/material/styles';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createAppTheme } from './create-theme';

const STORAGE_KEY = 'vouchline.themeMode';
const DARK_QUERY = '(prefers-color-scheme: dark)';

/** What the person chose: a fixed look, or to follow the device. */
export type ThemePreference = 'light' | 'dark' | 'system';

/** Dark until the person says otherwise. */
const DEFAULT_PREFERENCE: ThemePreference = 'dark';

interface ThemeModeValue {
  /** The look in use right now: always light or dark, even when the preference is `system`. */
  mode: PaletteMode;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeModeContext = createContext<ThemeModeValue | null>(null);

function initialPreference(): ThemePreference {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch {
    // Storage can be blocked; fall back to the default.
  }
  return DEFAULT_PREFERENCE;
}

function deviceIsDark(): boolean {
  return window.matchMedia?.(DARK_QUERY).matches ?? false;
}

/** Light, dark or the device's own setting, remembered on this device. Colors come from `createAppTheme`. */
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(initialPreference);
  const [systemDark, setSystemDark] = useState<boolean>(deviceIsDark);

  // Follow the device only while that is the choice.
  useEffect(() => {
    if (preference !== 'system') return;
    const query = window.matchMedia?.(DARK_QUERY);
    if (!query) return;
    const update = () => setSystemDark(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [preference]);

  const mode: PaletteMode = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
  const theme = useMemo(() => createAppTheme(mode), [mode]);
  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not remembering the choice is fine.
    }
  }, []);
  const value = useMemo(() => ({ mode, preference, setPreference }), [mode, preference, setPreference]);

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LocalizationProvider dateAdapter={AdapterDayjs}>{children}</LocalizationProvider>
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode(): ThemeModeValue {
  const value = useContext(ThemeModeContext);
  if (!value) throw new Error('useThemeMode must be used inside AppThemeProvider.');
  return value;
}
