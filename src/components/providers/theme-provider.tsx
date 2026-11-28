import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  canToggleTheme: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const desktopQuery = '(min-width: 768px)';
const systemDarkQuery = '(prefers-color-scheme: dark)';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [canToggleTheme, setCanToggleTheme] = useState(() => window.matchMedia(desktopQuery).matches);
  const [systemPrefersDark, setSystemPrefersDark] = useState(() => window.matchMedia(systemDarkQuery).matches);
  const [savedTheme, setSavedTheme] = useState<Theme | undefined>(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
  });
  const theme = (canToggleTheme && savedTheme) || (systemPrefersDark ? 'dark' : 'light');

  useEffect(() => {
    const desktop = window.matchMedia(desktopQuery);
    const system = window.matchMedia(systemDarkQuery);
    const updatePreferences = () => {
      setCanToggleTheme(desktop.matches);
      setSystemPrefersDark(system.matches);
    };
    desktop.addEventListener('change', updatePreferences);
    system.addEventListener('change', updatePreferences);
    updatePreferences();
    return () => {
      desktop.removeEventListener('change', updatePreferences);
      system.removeEventListener('change', updatePreferences);
    };
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.style.colorScheme = theme;
  }, [theme]);

  const setTheme = (theme: Theme) => {
    if (!canToggleTheme) return;
    setSavedTheme(theme);
    localStorage.setItem('theme', theme);
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return <ThemeContext.Provider value={{ theme, canToggleTheme, setTheme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
