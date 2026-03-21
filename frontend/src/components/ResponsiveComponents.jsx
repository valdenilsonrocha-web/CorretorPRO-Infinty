import React from 'react';

/**
 * Componente Container Responsivo
 * Fornece um container que se adapta automaticamente ao tamanho da tela
 */
export const ResponsiveContainer = ({ children, className = '', style = {} }) => {
  return (
    <div
      className={`responsive-container ${className}`}
      style={style}
    >
      {children}
    </div>
  );
};

/**
 * Componente Grid Responsivo
 * Cria um grid que muda de coluna baseado no breakpoint
 */
export const ResponsiveGrid = ({ children, columns = 3, gap = '20px', className = '', style = {} }) => {
  const defaultStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fit, minmax(250px, 1fr))`,
    gap: gap,
    ...style
  };

  return (
    <div className={`responsive-grid ${className}`} style={defaultStyle}>
      {children}
    </div>
  );
};

/**
 * Componente Flex Responsivo
 * Flex que muda direção em mobile
 */
export const ResponsiveFlex = ({ children, direction = 'row', justify = 'flex-start', align = 'center', gap = '15px', wrap = true, className = '', style = {} }) => {
  const defaultStyle = {
    display: 'flex',
    flexDirection: direction,
    justifyContent: justify,
    alignItems: align,
    gap: gap,
    flexWrap: wrap ? 'wrap' : 'nowrap',
    ...style
  };

  return (
    <div className={`flex-responsive ${className}`} style={defaultStyle}>
      {children}
    </div>
  );
};

/**
 * Componente Header Responsivo
 */
export const ResponsiveHeader = ({ title, subtitle, actions = null, className = '', style = {} }) => {
  return (
    <header
      className={`header-responsive ${className}`}
      style={{
        padding: 'clamp(16px, 3vw, 20px)',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        ...style
      }}
    >
      <div className="header-responsive-content" style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(1.2rem, 4vw, 1.8rem)' }}>
            {title}
          </h1>
          {subtitle && (
            <p style={{ margin: '5px 0 0 0', opacity: 0.9, fontSize: 'clamp(0.875rem, 2vw, 1rem)' }}>
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div>{actions}</div>}
      </div>
    </header>
  );
};

/**
 * Componente Card Responsivo
 */
export const ResponsiveCard = ({ children, className = '', style = {}, hoverable = true }) => {
  return (
    <div
      className={`card-responsive ${className}`}
      style={{
        background: 'white',
        borderRadius: 'clamp(6px, 2vw, 12px)',
        padding: 'clamp(16px, 4vw, 24px)',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
        transition: hoverable ? 'all 0.2s ease' : 'none',
        cursor: hoverable ? 'default' : 'default',
        ...style
      }}
      onMouseEnter={(e) => {
        if (hoverable) {
          e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.1)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={(e) => {
        if (hoverable) {
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.05)';
          e.currentTarget.style.transform = 'translateY(0)';
        }
      }}
    >
      {children}
    </div>
  );
};

/**
 * Componente Button Responsivo
 */
export const ResponsiveButton = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'medium',
  disabled = false,
  className = '', 
  style = {},
  ...props 
}) => {
  const baseStyle = {
    padding: 'clamp(10px, 2.5vw, 16px) clamp(16px, 4vw, 24px)',
    fontSize: 'clamp(0.875rem, 2vw, 1rem)',
    minHeight: '44px',
    minWidth: '44px',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '600',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s ease',
    userSelect: 'none',
    ...style
  };

  const variants = {
    primary: {
      backgroundColor: '#0052CC',
      color: 'white'
    },
    secondary: {
      backgroundColor: '#f0f5ff',
      color: '#0052CC',
      border: '2px solid #0052CC'
    },
    danger: {
      backgroundColor: '#e74c3c',
      color: 'white'
    }
  };

  return (
    <button
      className={`button-responsive ${className}`}
      style={{ ...baseStyle, ...variants[variant] }}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

/**
 * Componente Input Responsivo
 */
export const ResponsiveInput = ({
  type = 'text',
  placeholder = '',
  value = '',
  onChange = () => {},
  className = '',
  style = {},
  ...props
}) => {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={`input-responsive ${className}`}
      style={{
        width: '100%',
        padding: 'clamp(10px, 2vw, 14px) clamp(12px, 2vw, 16px)',
        fontSize: 'clamp(0.875rem, 2vw, 1rem)',
        border: '1px solid #ddd',
        borderRadius: '6px',
        boxSizing: 'border-box',
        fontFamily: 'inherit',
        minHeight: '44px',
        transition: 'all 0.2s ease',
        ...style
      }}
      {...props}
    />
  );
};

