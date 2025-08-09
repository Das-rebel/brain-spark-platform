import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { brainSparkColors, lightTheme, darkTheme, ThemeMode, BrainSparkTheme, cssCustomProperties } from '../styles/theme';

interface ThemeContextType {
  theme: BrainSparkTheme;
  mode: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  applyThemeToDOM: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  initialMode?: ThemeMode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ 
  children, 
  initialMode = 'light' 
}) => {
  const [mode, setMode] = useState<ThemeMode>(initialMode);
  const [theme, setThemeState] = useState<BrainSparkTheme>(lightTheme);

  // Update theme when mode changes
  useEffect(() => {
    const newTheme = mode === 'light' ? lightTheme : darkTheme;
    setThemeState(newTheme);
  }, [mode]);

  // Apply theme to DOM when theme changes
  useEffect(() => {
    applyThemeToDOM();
  }, [theme]);

  const toggleTheme = () => {
    setMode(prevMode => prevMode === 'light' ? 'dark' : 'light');
  };

  const setTheme = (newMode: ThemeMode) => {
    setMode(newMode);
  };

  const applyThemeToDOM = () => {
    const root = document.documentElement;
    
    // Apply CSS custom properties
    Object.entries(cssCustomProperties).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });

    // Apply theme-specific properties
    root.style.setProperty('--color-base-background', theme.base.background);
    root.style.setProperty('--color-base-foreground', theme.base.foreground);
    root.style.setProperty('--color-base-card', theme.base.card);
    root.style.setProperty('--color-base-cardForeground', theme.base.cardForeground);
    root.style.setProperty('--color-muted-default', theme.muted.default);
    root.style.setProperty('--color-muted-foreground', theme.muted.foreground);

    // Add theme class to body for global styling
    document.body.className = document.body.className
      .replace(/theme-\w+/g, '')
      .trim();
    document.body.classList.add(`theme-${mode}`);
  };

  const value: ThemeContextType = {
    theme,
    mode,
    toggleTheme,
    setTheme,
    applyThemeToDOM
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const useThemeColors = () => {
  const { theme } = useTheme();
  return theme;
};

export const useThemeMode = () => {
  const { mode, toggleTheme, setTheme } = useTheme();
  return { mode, toggleTheme, setTheme };
};

export default ThemeProvider;
