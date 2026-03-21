import React from 'react';
import { theme } from '../../theme/theme';

/**
 * Button Component - Modern 3D Design
 * Botão moderno com efeitos 3D e animações
 */
const Button = ({ 
  children, 
  variant = 'primary', // 'primary', 'secondary', 'success', 'danger', 'outline', 'ghost'
  size = 'medium', // 'small', 'medium', 'large'
  icon,
  iconPosition = 'left', // 'left', 'right'
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  style = {},
  className = '',
  ...props 
}) => {
  const [isPressed, setIsPressed] = React.useState(false);

  // Variantes de estilo
  const variants = {
    primary: {
      background: theme.gradients.primary,
      color: theme.colors.text.white,
      boxShadow: `${theme.shadows.md}, inset 0 1px 0 rgba(255, 255, 255, 0.2)`,
      hoverShadow: `${theme.shadows.lg}, inset 0 1px 0 rgba(255, 255, 255, 0.3)`,
    },
    secondary: {
      background: theme.gradients.secondary,
      color: theme.colors.text.white,
      boxShadow: `${theme.shadows.premium}, inset 0 1px 0 rgba(255, 255, 255, 0.2)`,
      hoverShadow: `0 10px 40px rgba(243, 156, 18, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3)`,
    },
    success: {
      background: theme.gradients.success,
      color: theme.colors.text.white,
      boxShadow: theme.shadows.md,
      hoverShadow: theme.shadows.lg,
    },
    danger: {
      background: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)',
      color: theme.colors.text.white,
      boxShadow: theme.shadows.md,
      hoverShadow: theme.shadows.lg,
    },
    outline: {
      background: 'transparent',
      color: theme.colors.primary.main,
      border: `2px solid ${theme.colors.primary.main}`,
      boxShadow: 'none',
      hoverShadow: theme.shadows.md,
    },
    ghost: {
      background: 'rgba(255, 255, 255, 0.1)',
      color: theme.colors.text.white,
      border: '1px solid rgba(255, 255, 255, 0.2)',
      boxShadow: 'none',
      hoverShadow: theme.shadows.sm,
    },
  };

  // Tamanhos
  const sizes = {
    small: {
      padding: '8px 16px',
      fontSize: theme.typography.fontSize.sm,
      borderRadius: theme.radius.md,
    },
    medium: {
      padding: '12px 24px',
      fontSize: theme.typography.fontSize.base,
      borderRadius: theme.radius.lg,
    },
    large: {
      padding: '16px 32px',
      fontSize: theme.typography.fontSize.lg,
      borderRadius: theme.radius.xl,
    },
  };

  const variantStyle = variants[variant] || variants.primary;
  const sizeStyle = sizes[size] || sizes.medium;

  const baseStyle = {
    ...variantStyle,
    ...sizeStyle,
    border: variantStyle.border || 'none',
    fontWeight: theme.typography.fontWeight.bold,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: `all ${theme.animations.duration.normal} ${theme.animations.easing.easeInOut}`,
    position: 'relative',
    overflow: 'hidden',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: fullWidth ? '100%' : 'auto',
    opacity: disabled ? 0.5 : 1,
    fontFamily: theme.typography.fontFamily.primary,
    textTransform: 'none',
    ...style,
  };

  const handleMouseEnter = (e) => {
    if (!disabled && !loading) {
      e.target.style.transform = 'translateY(-2px) scale(1.02)';
      e.target.style.boxShadow = variantStyle.hoverShadow;
    }
  };

  const handleMouseLeave = (e) => {
    if (!disabled && !loading) {
      e.target.style.transform = 'translateY(0) scale(1)';
      e.target.style.boxShadow = variantStyle.boxShadow;
    }
  };

  const handleMouseDown = () => {
    if (!disabled && !loading) {
      setIsPressed(true);
    }
  };

  const handleMouseUp = () => {
    setIsPressed(false);
  };

  const pressedStyle = isPressed ? {
    transform: 'translateY(0) scale(0.98)',
  } : {};

  return (
    <button
      className={`btn-3d ${className}`}
      style={{ ...baseStyle, ...pressedStyle }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onClick={disabled || loading ? undefined : onClick}
      disabled={disabled || loading}
      {...props}
    >
      {/* Loading spinner */}
      {loading && (
        <div style={{
          width: '16px',
          height: '16px',
          border: '2px solid rgba(255, 255, 255, 0.3)',
          borderTopColor: 'white',
          borderRadius: '50%',
          animation: 'spin 0.6s linear infinite',
        }} />
      )}

      {/* Icon esquerda */}
      {icon && iconPosition === 'left' && !loading && (
        <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>
      )}

      {/* Texto */}
      {children}

      {/* Icon direita */}
      {icon && iconPosition === 'right' && !loading && (
        <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>
      )}

      {/* Shimmer effect */}
      {!disabled && !loading && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: '-100%',
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
          animation: 'shimmer 3s infinite',
          pointerEvents: 'none',
        }} />
      )}
    </button>
  );
};

export default Button;

