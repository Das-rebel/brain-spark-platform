import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useEffect } from 'react';
import { lightTheme, darkTheme, cssCustomProperties } from '../styles/theme';
const ThemeContext = createContext(undefined);
export const ThemeProvider = ({ children, initialMode = 'light' }) => {
    const [mode, setMode] = useState(initialMode);
    const [theme, setThemeState] = useState(lightTheme);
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
    const setTheme = (newMode) => {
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
    const value = {
        theme,
        mode,
        toggleTheme,
        setTheme,
        applyThemeToDOM
    };
    return (_jsx(ThemeContext.Provider, { value: value, children: children }));
};
export const useTheme = () => {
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
