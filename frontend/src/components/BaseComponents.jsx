import React from 'react';

/**
 * Componentes base reutilizáveis para reduzir duplicação
 * Reduz tamanho dos arquivos JSX pesados
 */

// Card base otimizado
export const Card = ({ children, style = {}, className = '', ...props }) => (
  <div
    className={className}
    style={{
      background: 'rgba(255, 255, 255, 0.95)',
      borderRadius: '12px',
      padding: '16px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      transition: 'all 0.3s ease',
      ...style
    }}
    {...props}
  >
    {children}
  </div>
);

// Button base otimizado
export const Button = ({
  children,
  variant = 'primary',
  loading = false,
  disabled = false,
  style = {},
  className = '',
  ...props
}) => {
  const variants = {
    primary: {
      background: 'linear-gradient(135deg, #0A60FF 0%, #0850D6 100%)',
      color: 'white',
      border: 'none',
    },
    secondary: {
      background: 'rgba(255, 255, 255, 0.8)',
      color: '#0f2744',
      border: '1px solid #e0e0e0',
    },
    danger: {
      background: 'linear-gradient(135deg, #FF6B6B 0%, #EE5A52 100%)',
      color: 'white',
      border: 'none',
    },
  };

  return (
    <button
      disabled={loading || disabled}
      className={className}
      style={{
        padding: '10px 20px',
        borderRadius: '8px',
        cursor: loading || disabled ? 'not-allowed' : 'pointer',
        fontWeight: '600',
        fontSize: '14px',
        transition: 'all 0.3s ease',
        opacity: loading || disabled ? 0.6 : 1,
        ...variants[variant],
        ...style
      }}
      {...props}
    >
      {loading ? '⏳ ...' : children}
    </button>
  );
};

// Input base otimizado
export const Input = ({
  placeholder = '',
  type = 'text',
  value = '',
  onChange = () => {},
  style = {},
  className = '',
  icon = null,
  ...props
}) => (
  <div style={{ position: 'relative', width: '100%' }}>
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={className}
      style={{
        width: '100%',
        padding: icon ? '10px 40px 10px 12px' : '10px 12px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        fontSize: '14px',
        transition: 'border 0.3s ease',
        boxSizing: 'border-box',
        '::placeholder': { color: '#999' },
        ...style
      }}
      {...props}
    />
    {icon && (
      <span
        style={{
          position: 'absolute',
          right: '12px',
          top: '50%',
          transform: 'translateY(-50%)',
          color: '#999',
          pointerEvents: 'none',
        }}
      >
        {icon}
      </span>
    )}
  </div>
);

// Grid container otimizado
export const Grid = ({
  columns = 2,
  gap = '16px',
  children,
  style = {},
  className = '',
  ...props
}) => (
  <div
    className={className}
    style={{
      display: 'grid',
      gridTemplateColumns: `repeat(auto-fit, minmax(200px, 1fr))`,
      gap,
      ...style
    }}
    {...props}
  >
    {children}
  </div>
);

// Loading skeleton otimizado
export const Skeleton = ({
  width = '100%',
  height = '20px',
  style = {},
  count = 1,
  className = '',
}) => (
  <div className={className}>
    {Array(count).fill(0).map((_, i) => (
      <div
        key={i}
        style={{
          width,
          height,
          background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
          backgroundSize: '200% 100%',
          animation: 'pulse 2s infinite',
          borderRadius: '4px',
          marginBottom: i < count - 1 ? '8px' : '0',
          ...style
        }}
      />
    ))}
    <style>{`
      @keyframes pulse {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
  </div>
);

// Section container otimizado
export const Section = ({
  title,
  children,
  style = {},
  className = '',
  ...props
}) => (
  <div
    className={className}
    style={{
      marginBottom: '24px',
      ...style
    }}
    {...props}
  >
    {title && (
      <h2
        style={{
          fontSize: '18px',
          fontWeight: '700',
          marginBottom: '12px',
          color: '#1a1a2e',
        }}
      >
        {title}
      </h2>
    )}
    {children}
  </div>
);

export default {
  Card,
  Button,
  Input,
  Grid,
  Skeleton,
  Section,
};

