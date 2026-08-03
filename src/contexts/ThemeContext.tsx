import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export type Theme = 'green' | 'amber' | 'cyan' | 'magenta';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'green',
  setTheme: async () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { user, profile, refreshProfile } = useAuth();
  
  // Default to green or profile theme
  const initialTheme = (profile?.theme as Theme) || (localStorage.getItem('theme') as Theme) || 'green';
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  useEffect(() => {
    if (profile?.theme && profile.theme !== theme) {
      setThemeState(profile.theme as Theme);
    }
  }, [profile?.theme]);

  useEffect(() => {
    // Apply theme class to document body
    // Remove existing theme classes first
    document.body.classList.remove('theme-green', 'theme-amber', 'theme-cyan', 'theme-magenta');
    document.body.classList.add(`theme-${theme}`);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const setTheme = async (newTheme: Theme) => {
    setThemeState(newTheme);
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid), { theme: newTheme }, { merge: true });
        await refreshProfile();
      } catch (err) {
        console.error('Failed to save theme', err);
      }
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
