import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ThemeContextType {
    isDarkMode: boolean;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

interface ThemeProviderProps {
    children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
    const [isDarkMode, setIsDarkMode] = useState(false);

    // Load theme preference from localStorage on mount
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        // Use saved preference, or system preference if no saved preference
        const shouldBeDark = savedTheme === 'dark' || (!savedTheme && prefersDark);

        if (shouldBeDark) {
            setIsDarkMode(true);
            document.documentElement.classList.add('dark');
        }
    }, []);

    const toggleTheme = async () => {
        setIsDarkMode((prev) => {
            const newMode = !prev;

            // Add transition class for smooth animation
            document.documentElement.style.setProperty('transition', 'background-color 300ms ease-in-out, color 300ms ease-in-out');

            if (newMode) {
                document.documentElement.classList.add('dark');
                localStorage.setItem('theme', 'dark');
            } else {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('theme', 'light');
            }

            // TODO: Save to user profile via API
            // try {
            //     await userAPI.updatePreferences({ theme: newMode ? 'dark' : 'light' });
            // } catch (error) {
            //     console.error('Failed to save theme preference:', error);
            // }

            // Remove transition class after animation completes
            setTimeout(() => {
                document.documentElement.style.removeProperty('transition');
            }, 300);

            return newMode;
        });
    };

    const value: ThemeContextType = {
        isDarkMode,
        toggleTheme,
    };

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
