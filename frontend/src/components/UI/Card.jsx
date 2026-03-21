import React from 'react';
import { theme } from '../../theme/theme';

/**
 * Card Component - Glassmorphism Design
 * Componente de card moderno com efeito de vidro e animações 3D
 */
const Card = ({ 
  children, 
  variant = 'medium', // 'light', 'medium', 'strong', 'dark'
  hover = true,
  onClick,
  style = {},
  className = '',
  gradient,
  icon,
  badge,
  ...props 
}) => {
  const glassStyle = theme.glass[variant] || theme.glass.medium;

  const baseStyle = {
    background: gradient || glassStyle.background,
    backdropFilter: glassStyle.backdropFilter,
    WebkitBackdropFilter: glassStyle.backdropFilter,
    border: glassStyle.border,
    borderRadius: theme.radius.xl,
    padding: '24px',
    boxShadow: `${theme.shadows.lg}, inset 0 1px 0 rgba(255, 255, 255, 0.2)`,
    transition: `all ${theme.animations.duration.normal} ${theme.animations.easing.easeInOut}`,
    position: 'relative',
    overflow: 'hidden',
    cursor: onClick ? 'pointer' : 'default',
    ...style,
  };

  const [isHovered, setIsHovered] = React.useState(false);

  const hoverStyle = hover && isHovered ? {
    transform: 'translateY(-8px) scale(1.02)',
    boxShadow: `${theme.shadows.xl}, inset 0 1px 0 rgba(255, 255, 255, 0.3)`,
  } : {};

  return (
    <div
      className={`glass-card ${className}`}
      style={{ ...baseStyle, ...hoverStyle }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      {...props}
    >
      {/* Top shine effect */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '1px',
        background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.5), transparent)',
      }} />
      
      {/* Badge */}
      {badge && (
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          background: theme.gradients.secondary,
          color: 'white',
          padding: '6px 12px',
          borderRadius: theme.radius.full,
          fontSize: theme.typography.fontSize.xs,
          fontWeight: theme.typography.fontWeight.bold,
          boxShadow: theme.shadows.premium,
        }}>
          {badge}
        </div>
      )}

      {/* Icon */}
      {icon && (
        <div style={{
          marginBottom: '16px',
          fontSize: '2.5rem',
        }}>
          {icon}
        </div>
      )}

      {children}
    </div>
  );
};

export default Card;

