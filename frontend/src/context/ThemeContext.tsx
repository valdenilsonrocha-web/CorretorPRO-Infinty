import React, { createContext, useContext, useState } from 'react';

// Paleta de Cores Premium - Infinity Style
const colors = {
  light: {
    background: '#F8FAFC', // Slate 50
    surface: '#FFFFFF',    // Pure White
    textPrimary: '#0F172A', // Slate 900
    textSecondary: '#64748B', // Slate 500
    accent: '#2563EB',     // Infinity Blue
    accentGradient: ['#2563EB', '#1D4ED8'],
    border: '#E2E8F0',
    icon: '#475569',
    statusBarStyle: 'dark-content' as const,
  },
  dark: {
    background: '#0F172A', // Slate 900 (Fundo Dark Profundo)
    surface: '#1E293B',    // Slate 800 (Cartões)
    textPrimary: '#F1F5F9', // Slate 100
    textSecondary: '#94A3B8', // Slate 400
    accent: '#3B82F6',     // Lighter Blue para brilhar no escuro
    accentGradient: ['#3B82F6', '#1D4ED8'],
    border: '#334155',
    icon: '#CBD5E1',
    statusBarStyle: 'dark-content' as const,
  }
};

type ThemeType = typeof colors.light;

interface ThemeContextData {
  theme: ThemeType;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextData>({} as ThemeContextData);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Detecta tema preferido do sistema (se disponível)
  const prefersDark = typeof window !== 'undefined' 
    ? window.matchMedia('(prefers-color-scheme: dark)').matches 
    : false;
  
  const [isDark, setIsDark] = useState(prefersDark);

  const theme = isDark ? colors.dark : colors.light;

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);