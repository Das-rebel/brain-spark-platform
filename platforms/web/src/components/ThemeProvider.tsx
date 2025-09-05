import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'neon' | 'sunset';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  themes: Theme[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const themes: Theme[] = ['light', 'dark', 'neon', 'sunset'];

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>('light');

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('brain-spark-theme') as Theme;
    if (savedTheme && themes.includes(savedTheme)) {
      setThemeState(savedTheme);
    }

    // Also check for system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (!savedTheme && prefersDark) {
      setThemeState('dark');
    }
  }, []);

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('brain-spark-theme', theme);

    // Update CSS custom properties dynamically
    const root = document.documentElement;

    switch (theme) {
      case 'dark':
        root.style.setProperty('--theme-background-primary', '15, 23, 42');
        root.style.setProperty('--theme-background-secondary', '30, 41, 59');
        root.style.setProperty('--theme-text-primary', '248, 250, 252');
        root.style.setProperty('--theme-text-secondary', '148, 163, 184');
        break;
      case 'neon':
        root.style.setProperty('--theme-primary', '255, 0, 255');
        root.style.setProperty('--theme-secondary', '0, 255, 255');
        root.style.setProperty('--theme-accent', '255, 255, 0');
        break;
      case 'sunset':
        root.style.setProperty('--theme-primary', '255, 69, 0');
        root.style.setProperty('--theme-secondary', '255, 140, 0');
        root.style.setProperty('--theme-accent', '255, 215, 0');
        break;
      default: // light
        root.style.setProperty('--theme-background-primary', '255, 255, 255');
        root.style.setProperty('--theme-background-secondary', '248, 250, 252');
        root.style.setProperty('--theme-text-primary', '15, 23, 42');
        root.style.setProperty('--theme-text-secondary', '100, 116, 139');
        break;
    }
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const toggleTheme = () => {
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setThemeState(themes[nextIndex]);
  };

  const value: ThemeContextType = {
    theme,
    setTheme,
    toggleTheme,
    themes
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeProvider;
