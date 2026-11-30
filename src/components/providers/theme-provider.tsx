import React, { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const systemDarkQuery = '(prefers-color-scheme: dark)';
const themePreferenceKey = 'themePreference';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [systemPrefersDark, setSystemPrefersDark] = useState(() => window.matchMedia(systemDarkQuery).matches);
  const [themePreference, setThemePreference] = useState<Theme | undefined>(() => {
    const preference = localStorage.getItem(themePreferenceKey);
    if (preference === 'light' || preference === 'dark') {
      return preference;
    }
  });
  const theme = themePreference ?? (systemPrefersDark ? 'dark' : 'light');

  useEffect(() => {
    const system = window.matchMedia(systemDarkQuery);
    const updateSystemTheme = () => setSystemPrefersDark(system.matches);
    system.addEventListener('change', updateSystemTheme);
    updateSystemTheme();
    return () => system.removeEventListener('change', updateSystemTheme);
  }, []);

  useLayoutEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.style.colorScheme = theme;
  }, [theme]);

  const setTheme = (theme: Theme) => {
    setThemePreference(theme);
    localStorage.setItem(themePreferenceKey, theme);
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
