// CorretorPRO - Sistema de Design Bradesco
// Paleta: Azul Bradesco corporativo em múltiplos tons
// Ícones: Monocromáticos em branco
// Cores: Apenas Azul + Branco + Cinza Neutro
// Design System Profissional - 2026

export const theme = {
  // Paleta de Cores - BRADESCO Corporativo
  colors: {
    primary: {
      main: '#003d82',        // Azul Bradesco corporativo principal
      dark: '#002147',        // Azul navy escuro intenso
      light: '#1563ba',       // Azul médio corporativo
      accent: '#2d7fd1',      // Azul vibrante claro
      50: '#e8f1f9',
      100: '#d1e3f3',
      200: '#a3c7e7',
      300: '#75afe0',
      400: '#4a8fd4',
      500: '#2d7fd1',
      600: '#1563ba',
      700: '#003d82',
      800: '#002147',
      900: '#001229',
    },
    secondary: {
      main: '#4a8fd4',        // Azul claro corporativo
      dark: '#2d7fd1',        // Azul médio
      light: '#6fa5df',       // Azul suave claro
      premium: '#1563ba',     // Azul premium corporativo
      50: '#f0f5fa',
      100: '#e1ebf5',
      200: '#c3d7ec',
      300: '#a5c3e2',
      400: '#87afd9',
      500: '#6fa5df',
      600: '#4a8fd4',
      700: '#2d7fd1',
      800: '#1563ba',
      900: '#003d82',
    },
    accent: {
      success: '#27ae60',   // Verde sucesso (raro uso)
      error: '#d32f2f',     // Vermelho alerta (raro uso)
      warning: '#003d82',   // Aviso = azul corporativo
      info: '#003d82',      // Informação = azul corporativo
      purple: '#003d82',    // Roxo = azul corporativo
    },
    neutral: {
      white: '#ffffff',
      black: '#1a1a2e',
      gray: {
        50: '#f5f7fa',
        100: '#f0f2f5',
        200: '#dde2e8',
        300: '#c9cfd7',
        400: '#9ea6b0',
        500: '#5a6672',
        600: '#495057',
        700: '#343a40',
        800: '#212529',
        900: '#0a0f14',
      }
    },
    background: {
      main: '#f5f7fa',
      alt: '#ffffff',
      dark: '#003d82',
      elevated: '#fafbfc',
    },
    text: {
      primary: '#1a1a2e',
      secondary: '#5a6672',
      light: '#9ea6b0',
      white: '#ffffff',
    },
    border: {
      light: '#dde2e8',
      main: '#c9cfd7',
      dark: '#003d82',
    }
  },

  // Gradientes Bradesco - Tons de Azul
  gradients: {
    primary: 'linear-gradient(135deg, #003d82 0%, #1563ba 50%, #2d7fd1 100%)',
    primaryReverse: 'linear-gradient(135deg, #2d7fd1 0%, #1563ba 50%, #003d82 100%)',
    secondary: 'linear-gradient(135deg, #1563ba 0%, #2d7fd1 100%)',
    secondaryReverse: 'linear-gradient(135deg, #2d7fd1 0%, #1563ba 100%)',
    premium: 'linear-gradient(135deg, #003d82 0%, #1563ba 50%, #4a8fd4 100%)',
    premiumGold: 'linear-gradient(135deg, #003d82 0%, #2d7fd1 50%, #4a8fd4 100%)',
    dark: 'linear-gradient(135deg, #002147 0%, #003d82 100%)',
    darkBlue: 'linear-gradient(180deg, #002147 0%, #003d82 50%, #1563ba 100%)',
    light: 'linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%)',
    lightBlue: 'linear-gradient(135deg, #e8f1f9 0%, #d1e3f3 100%)',
    success: 'linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)',
    info: 'linear-gradient(135deg, #003d82 0%, #2d7fd1 100%)',
    purple: 'linear-gradient(135deg, #003d82 0%, #1563ba 100%)',
    sunset: 'linear-gradient(135deg, #003d82 0%, #1563ba 50%, #2d7fd1 100%)',
    ocean: 'linear-gradient(135deg, #003d82 0%, #2d7fd1 100%)',
    forest: 'linear-gradient(135deg, #003d82 0%, #1563ba 100%)',
    blueGradient: 'linear-gradient(135deg, #003d82 0%, #1563ba 40%, #2d7fd1 100%)',
    blueReverse: 'linear-gradient(135deg, #2d7fd1 0%, #1563ba 60%, #003d82 100%)',
  },

  // Efeitos Glassmorphism
  glass: {
    light: {
      background: 'rgba(0, 61, 130, 0.08)',
      backdropFilter: 'blur(20px) saturate(180%)',
      border: '1px solid rgba(0, 61, 130, 0.12)',
    },
    medium: {
      background: 'rgba(0, 61, 130, 0.12)',
      backdropFilter: 'blur(24px) saturate(180%)',
      border: '1px solid rgba(0, 61, 130, 0.18)',
    },
    strong: {
      background: 'rgba(0, 61, 130, 0.16)',
      backdropFilter: 'blur(30px) saturate(180%)',
      border: '1px solid rgba(0, 61, 130, 0.24)',
    },
    dark: {
      background: 'rgba(0, 33, 71, 0.90)',
      backdropFilter: 'blur(20px) saturate(180%)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
    },
  },

  // Sombras - Corporativo Bradesco
  shadows: {
    sm: '0 2px 8px rgba(0, 61, 130, 0.06)',
    md: '0 4px 16px rgba(0, 61, 130, 0.10)',
    lg: '0 8px 32px rgba(0, 61, 130, 0.14)',
    xl: '0 16px 48px rgba(0, 61, 130, 0.20)',
    premium: '0 8px 32px rgba(45, 127, 209, 0.25)',
    glow: {
      blue: '0 0 30px rgba(45, 127, 209, 0.4)',
      gold: '0 0 30px rgba(45, 127, 209, 0.4)',
      white: '0 0 20px rgba(255, 255, 255, 0.3)',
    }
  },

  // Bordas
  radius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    xxl: '32px',
    full: '999px',
  },

  // Tipografia
  typography: {
    fontFamily: {
      primary: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      secondary: "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif",
      mono: "'Fira Code', 'Courier New', monospace",
    },
    fontSize: {
      xs: '0.75rem',    // 12px
      sm: '0.875rem',   // 14px
      base: '1rem',     // 16px
      lg: '1.125rem',   // 18px
      xl: '1.25rem',    // 20px
      '2xl': '1.5rem',  // 24px
      '3xl': '1.875rem',// 30px
      '4xl': '2.25rem', // 36px
      '5xl': '3rem',    // 48px
      '6xl': '3.75rem', // 60px
    },
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
      black: 900,
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
      loose: 2,
    },
    letterSpacing: {
      tighter: '-0.02em',
      tight: '-0.01em',
      normal: '0',
      wide: '0.01em',
      wider: '0.02em',
      widest: '0.05em',
    }
  },

  // Espaçamento
  spacing: {
    0: '0',
    1: '0.25rem',   // 4px
    2: '0.5rem',    // 8px
    3: '0.75rem',   // 12px
    4: '1rem',      // 16px
    5: '1.25rem',   // 20px
    6: '1.5rem',    // 24px
    8: '2rem',      // 32px
    10: '2.5rem',   // 40px
    12: '3rem',     // 48px
    16: '4rem',     // 64px
    20: '5rem',     // 80px
    24: '6rem',     // 96px
  },

  // Breakpoints
  breakpoints: {
    xs: '320px',
    sm: '480px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    xxl: '1536px',
  },

  // Animações
  animations: {
    duration: {
      fast: '150ms',
      normal: '300ms',
      slow: '500ms',
      slower: '800ms',
    },
    easing: {
      linear: 'linear',
      ease: 'ease',
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    }
  },

  // Z-Index
  zIndex: {
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
  },

  // Imagens do aplicativo
  images: {
    logo: '/logo.png',
    logoGif: '/LOGO.gif',
    logo2: '/Logo2.png',
    banner: '/baner.png',
    splash: '/abertura.png',
    login: '/login.png',
    index: '/index.png',
    appIcon: '/appicon.png',
    icons: {
      properties: '/imovel.png',
      clients: '/Corretor.png',
      constructor: '/Construtor.png',
      constructorIcon: '/construtor-icon.png',
      financing: '/financiamento.png',
      agenda: '/agenda.png',
      settings: '/configurações.png',
      ai: '/IA.png',
      button: '/botão.png',
      arrow: '/seta.png',
    },
    decorative: {
      divider: '/linha divisora.png',
    }
  },

  // Componentes pré-estilizados
  components: {
    button: {
      primary: {
        background: 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)',
        color: '#ffffff',
        padding: '14px 32px',
        borderRadius: '16px',
        fontWeight: 700,
        boxShadow: '0 8px 32px rgba(243, 156, 18, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      secondary: {
        background: 'linear-gradient(135deg, #0f2744 0%, #1a4d8f 100%)',
        color: '#ffffff',
        padding: '14px 32px',
        borderRadius: '16px',
        fontWeight: 700,
        boxShadow: '0 8px 32px rgba(15, 39, 68, 0.16)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }
    },
    card: {
      glass: {
        background: 'rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(24px) saturate(180%)',
        border: '1px solid rgba(255, 255, 255, 0.18)',
        borderRadius: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
      },
      elevated: {
        background: '#ffffff',
        borderRadius: '16px',
        boxShadow: '0 4px 16px rgba(15, 39, 68, 0.12)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }
    },
    input: {
      default: {
        padding: '12px 16px',
        background: '#fafafa',
        border: '2px solid #f0f0f0',
        borderRadius: '12px',
        fontSize: '14px',
        transition: 'all 0.3s ease',
      }
    }
  }
};

export default theme;
