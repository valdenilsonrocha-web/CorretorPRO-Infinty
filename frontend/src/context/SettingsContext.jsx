import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  // Estados padrão
  const defaultSettings = useMemo(() => ({
    theme: 'light',
    fontSize: 'medium',
    fontFamily: 'system',
    language: 'pt-BR',
    notifications: true,
    soundEnabled: true,
    compactMode: false,
    showOnboarding: true,
    autoSave: true,
    colorMode: 'default',
    contrast: 'normal',
  }), []);

  // Carregar configurações do localStorage
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('corretorPRO_settings');
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch (error) {
      console.error('Erro ao carregar settings:', error);
      return defaultSettings;
    }
  });

  // Aplicar tema ao documento
  useEffect(() => {
    applyTheme();
    applyFontSize();
    applyFontFamily();
    applyContrast();
  }, [settings.theme, settings.fontSize, settings.fontFamily, settings.contrast]);

  const applyTheme = () => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.style.colorScheme = 'dark';
      document.body.classList.add('theme-dark');
      document.body.classList.remove('theme-light');
    } else {
      root.style.colorScheme = 'light';
      document.body.classList.add('theme-light');
      document.body.classList.remove('theme-dark');
    }
  };

  const applyFontSize = () => {
    const root = document.documentElement;
    const sizes = {
      small: '14px',
      medium: '16px',
      large: '18px',
      extraLarge: '20px',
    };
    root.style.fontSize = sizes[settings.fontSize] || sizes.medium;
  };

  const applyFontFamily = () => {
    const root = document.documentElement;
    const fonts = {
      system: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`,
      serif: `Georgia, 'Times New Roman', serif`,
      mono: `'Courier New', Courier, monospace`,
      modern: `'Trebuchet MS', 'Lucida Grande', sans-serif`,
      readable: `'Calibri', 'Candara', sans-serif`,
    };
    root.style.fontFamily = fonts[settings.fontFamily] || fonts.system;
  };

  const applyContrast = () => {
    const root = document.documentElement;
    if (settings.contrast === 'high') {
      root.style.filter = 'contrast(1.2)';
    } else if (settings.contrast === 'low') {
      root.style.filter = 'contrast(0.8)';
    } else {
      root.style.filter = 'contrast(1)';
    }
  };

  // Salvar configurações no localStorage
  const updateSetting = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    try {
      localStorage.setItem('corretorPRO_settings', JSON.stringify(newSettings));
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  };

  // Atualizar múltiplas configurações
  const updateSettings = (updates) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    try {
      localStorage.setItem('corretorPRO_settings', JSON.stringify(newSettings));
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  };

  // Resetar para padrão
  const resetSettings = () => {
    setSettings(defaultSettings);
    try {
      localStorage.setItem('corretorPRO_settings', JSON.stringify(defaultSettings));
    } catch (error) {
      console.error('Erro ao resetar configurações:', error);
    }
  };

  const value = {
    settings,
    updateSetting,
    updateSettings,
    resetSettings,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings deve ser usado dentro de SettingsProvider');
  }
  return context;
};

