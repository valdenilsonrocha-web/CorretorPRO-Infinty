import React from 'react';

/**
 * Componente de Ícone Reutilizável
 * Exibe ícones do aplicativo com estilos consistentes
 */
const Icon = ({ 
  src, 
  alt = 'ícone', 
  size = 'md', 
  variant = 'default',
  onClick,
  className = '',
  style = {},
  ...props 
}) => {
  // Tamanhos disponíveis
  const sizes = {
    xs: '20px',
    sm: '32px',
    md: '48px',
    lg: '64px',
    xl: '96px',
    xxl: '128px',
  };

  // Variantes de estilo
  const variants = {
    default: {
      filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))',
      transition: 'all 0.3s ease',
    },
    glow: {
      filter: 'drop-shadow(0 4px 12px rgba(243, 156, 18, 0.5))',
      transition: 'all 0.3s ease',
    },
    premium: {
      filter: 'drop-shadow(0 8px 24px rgba(243, 156, 18, 0.6))',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    },
    white: {
      filter: 'drop-shadow(0 4px 12px rgba(255, 255, 255, 0.4))',
      transition: 'all 0.3s ease',
    },
    dark: {
      filter: 'drop-shadow(0 4px 12px rgba(15, 39, 68, 0.6))',
      transition: 'all 0.3s ease',
    },
  };

  const handleMouseEnter = (e) => {
    if (onClick) {
      e.currentTarget.style.transform = 'scale(1.1) rotateY(10deg)';
    }
  };

  const handleMouseLeave = (e) => {
    if (onClick) {
      e.currentTarget.style.transform = 'scale(1) rotateY(0deg)';
    }
  };

  const containerStyle = {
    width: sizes[size] || size,
    height: sizes[size] || size,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: onClick ? 'pointer' : 'default',
    ...style,
  };

  const imgStyle = {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    ...variants[variant],
  };

  return (
    <div 
      className={`icon-component ${className}`}
      style={containerStyle}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      <img 
        src={src} 
        alt={alt}
        style={imgStyle}
        draggable="false"
      />
    </div>
  );
};

export default Icon;

