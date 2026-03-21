import React from 'react';
import { theme } from '../../theme/theme';

/**
 * Input Component - Modern Glass Design
 * Campo de entrada moderno com efeito glassmorphism
 */
const Input = ({ 
  type = 'text',
  label,
  placeholder,
  value,
  onChange,
  error,
  icon,
  iconPosition = 'left', // 'left', 'right'
  disabled = false,
  required = false,
  fullWidth = false,
  variant = 'default', // 'default', 'glass'
  style = {},
  className = '',
  ...props 
}) => {
  const [isFocused, setIsFocused] = React.useState(false);

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: fullWidth ? '100%' : 'auto',
  };

  const labelStyle = {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: variant === 'glass' ? theme.colors.text.white : theme.colors.text.primary,
    marginBottom: '4px',
  };

  const inputWrapperStyle = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  };

  const inputBaseStyle = {
    width: '100%',
    padding: icon ? (iconPosition === 'left' ? '12px 16px 12px 44px' : '12px 44px 12px 16px') : '12px 16px',
    fontSize: theme.typography.fontSize.base,
    fontFamily: theme.typography.fontFamily.primary,
    borderRadius: theme.radius.lg,
    transition: `all ${theme.animations.duration.normal} ${theme.animations.easing.easeInOut}`,
    outline: 'none',
    ...style,
  };

  const variantStyles = {
    default: {
      background: theme.colors.background.alt,
      border: `2px solid ${error ? theme.colors.accent.error : (isFocused ? theme.colors.primary.main : theme.colors.border.light)}`,
      color: theme.colors.text.primary,
      boxShadow: isFocused ? theme.shadows.md : theme.shadows.sm,
    },
    glass: {
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: `2px solid ${error ? theme.colors.accent.error : (isFocused ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.2)')}`,
      color: theme.colors.text.white,
      boxShadow: isFocused ? theme.shadows.glow.white : 'none',
    },
  };

  const iconStyle = {
    position: 'absolute',
    [iconPosition]: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: variant === 'glass' ? 'rgba(255, 255, 255, 0.7)' : theme.colors.text.secondary,
    pointerEvents: 'none',
    fontSize: '18px',
  };

  const errorStyle = {
    fontSize: theme.typography.fontSize.xs,
    color: variant === 'glass' ? '#ff8080' : theme.colors.accent.error,
    marginTop: '4px',
  };

  return (
    <div style={containerStyle} className={className}>
      {/* Label */}
      {label && (
        <label style={labelStyle}>
          {label}
          {required && <span style={{ color: theme.colors.accent.error, marginLeft: '4px' }}>*</span>}
        </label>
      )}

      {/* Input wrapper */}
      <div style={inputWrapperStyle}>
        {/* Icon */}
        {icon && <div style={iconStyle}>{icon}</div>}

        {/* Input field */}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          required={required}
          style={{
            ...inputBaseStyle,
            ...variantStyles[variant],
          }}
          {...props}
        />
      </div>

      {/* Error message */}
      {error && <span style={errorStyle}>{error}</span>}
    </div>
  );
};

export default Input;

