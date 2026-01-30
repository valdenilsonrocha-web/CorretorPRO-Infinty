/**
 * Configuração de Responsividade do CorretorPRO
 * Define breakpoints, espaçamentos e outras configurações responsivas
 */

export const RESPONSIVE_CONFIG = {
  // Breakpoints em pixels
  breakpoints: {
    mobile: 480,
    tablet: 768,
    desktop: 1024,
    wide: 1440,
  },

  // Nomes dos breakpoints
  breakpointNames: {
    xs: 'mobile',
    sm: 'tablet',
    md: 'desktop',
    lg: 'wide',
  },

  // Espaçamentos padronizados (em pixels)
  spacing: {
    xs: '8px',
    sm: '12px',
    md: '16px',
    lg: '20px',
    xl: '24px',
    '2xl': '32px',
    '3xl': '40px',
  },

  // Tamanhos de fonte responsivos
  fontSizes: {
    xs: 'clamp(0.75rem, 1.5vw, 0.875rem)',
    sm: 'clamp(0.875rem, 2vw, 1rem)',
    base: 'clamp(1rem, 2.5vw, 1.125rem)',
    lg: 'clamp(1.125rem, 3vw, 1.25rem)',
    xl: 'clamp(1.25rem, 3.5vw, 1.5rem)',
    '2xl': 'clamp(1.5rem, 4vw, 1.875rem)',
    '3xl': 'clamp(1.875rem, 5vw, 2.25rem)',
  },

  // Alturas mínimas de toque
  touchTargets: {
    button: '44px',
    input: '44px',
    card: '60px',
  },

  // Sombras responsivas
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
    md: '0 2px 8px rgba(0, 0, 0, 0.08)',
    lg: '0 4px 16px rgba(0, 0, 0, 0.1)',
    xl: '0 8px 24px rgba(0, 0, 0, 0.12)',
  },

  // Cores principais
  colors: {
    primary: '#0052CC',
    primaryLight: '#003d99',
    secondary: '#FF6B00',
    success: '#27AE60',
    danger: '#e74c3c',
    warning: '#f39c12',
    info: '#00B4D8',
    background: '#f5f5f5',
    border: '#ddd',
    text: '#213547',
    textSecondary: '#666',
  },

  // Raios de borda responsivos
  borderRadius: {
    sm: '4px',
    md: '6px',
    lg: 'clamp(8px, 2vw, 12px)',
    full: '9999px',
  },

  // Transições
  transitions: {
    fast: '0.15s ease',
    base: '0.2s ease',
    slow: '0.3s ease',
  },

  // Comprimento máximo de linha
  maxWidth: {
    container: '1200px',
    narrow: '800px',
    wide: '1400px',
  },
};

/**
 * Hook customizado para detectar tamanho da tela
 * Uso: const isMobile = useResponsive().isMobile
 */
export const useResponsive = () => {
  const [windowSize, setWindowSize] = React.useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
  });

  React.useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const width = windowSize.width;

  return {
    width,
    isMobile: width <= RESPONSIVE_CONFIG.breakpoints.mobile,
    isTablet: width > RESPONSIVE_CONFIG.breakpoints.mobile && width <= RESPONSIVE_CONFIG.breakpoints.tablet,
    isDesktop: width > RESPONSIVE_CONFIG.breakpoints.tablet,
    isWide: width >= RESPONSIVE_CONFIG.breakpoints.wide,
  };
};

/**
 * Media queries predefinidas para uso em CSS-in-JS
 */
export const mediaQueries = {
  mobile: `@media (max-width: ${RESPONSIVE_CONFIG.breakpoints.mobile}px)`,
  tablet: `@media (min-width: ${RESPONSIVE_CONFIG.breakpoints.mobile + 1}px) and (max-width: ${RESPONSIVE_CONFIG.breakpoints.tablet}px)`,
  desktop: `@media (min-width: ${RESPONSIVE_CONFIG.breakpoints.tablet + 1}px)`,
  touch: `@media (hover: none) and (pointer: coarse)`,
  noTouch: `@media (hover: hover) and (pointer: fine)`,
  darkMode: `@media (prefers-color-scheme: dark)`,
  reduceMotion: `@media (prefers-reduced-motion: reduce)`,
  highDPI: `@media (min-device-pixel-ratio: 2)`,
};

/**
 * Utilitário para estilo responsivo
 */
export const getResponsiveStyle = (property, mobileValue, tabletValue, desktopValue) => {
  return {
    [property]: mobileValue,
    [mediaQueries.tablet]: {
      [property]: tabletValue,
    },
    [mediaQueries.desktop]: {
      [property]: desktopValue,
    },
  };
};

export default RESPONSIVE_CONFIG;
