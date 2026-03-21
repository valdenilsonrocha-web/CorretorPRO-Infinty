import React from 'react';

/**
 * Botão Primário
 * Fundo primary, texto branco, 8px radius
 * Hover: 10% mais escuro
 */
export const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md',
  fullWidth = false,
  disabled = false,
  className = '',
  ...props 
}) => {
  const baseClasses = 'rounded-button font-semibold transition-all duration-200 flex items-center justify-center';
  
  const variants = {
    primary: `bg-primary text-white hover:bg-primary-hover active:scale-95 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`,
    secondary: `border border-primary text-primary bg-transparent hover:bg-primary-light active:scale-95 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`,
  };
  
  const sizes = {
    sm: 'px-3 py-1 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };
  
  const widthClass = fullWidth ? 'w-full' : '';
  
  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

/**
 * Card Padrão
 * Fundo surface, borda 1px border, shadow suave
 * Padding de 16px ou 24px (múltiplos de 8)
 */
export const Card = ({ 
  children, 
  padding = 'md',
  hover = false,
  className = '',
  ...props 
}) => {
  const baseClasses = 'bg-surface border border-border rounded-card shadow-card';
  const hoverClasses = hover ? 'hover:shadow-card-hover transition-all duration-200 cursor-pointer' : '';
  
  const paddings = {
    sm: 'p-2',  // 16px
    md: 'p-3',  // 24px
    lg: 'p-4',  // 32px
  };
  
  return (
    <div 
      className={`${baseClasses} ${hoverClasses} ${paddings[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * Input
 * Borda border, fundo surface
 * Focus: borda muda para primary com ring suave
 */
export const Input = ({ 
  label, 
  error,
  helperText,
  className = '',
  ...props 
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-text-secondary text-sm font-regular mb-1">
          {label}
        </label>
      )}
      <input
        className={`
          w-full px-3 py-2 
          bg-surface border border-border rounded-input
          text-text-main font-regular
          focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary focus:ring-opacity-20
          transition-all duration-200
          ${error ? 'border-error focus:border-error focus:ring-error' : ''}
          ${className}
        `}
        {...props}
      />
      {helperText && (
        <p className={`text-sm mt-1 ${error ? 'text-error' : 'text-text-secondary'}`}>
          {helperText}
        </p>
      )}
    </div>
  );
};

/**
 * Textarea
 * Similar ao Input, mas com área de texto
 */
export const Textarea = ({ 
  label, 
  error,
  helperText,
  rows = 4,
  className = '',
  ...props 
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-text-secondary text-sm font-regular mb-1">
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        className={`
          w-full px-3 py-2 
          bg-surface border border-border rounded-input
          text-text-main font-regular
          focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary focus:ring-opacity-20
          transition-all duration-200
          resize-vertical
          ${error ? 'border-error focus:border-error focus:ring-error' : ''}
          ${className}
        `}
        {...props}
      />
      {helperText && (
        <p className={`text-sm mt-1 ${error ? 'text-error' : 'text-text-secondary'}`}>
          {helperText}
        </p>
      )}
    </div>
  );
};

/**
 * Checkbox
 * Estilo moderno com animação
 */
export const Checkbox = ({ 
  label, 
  checked, 
  onChange,
  className = '',
  ...props 
}) => {
  return (
    <label className={`flex items-center cursor-pointer ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="
          w-5 h-5 
          text-primary bg-surface border-border rounded
          focus:ring-2 focus:ring-primary focus:ring-opacity-20
          transition-all duration-200
          cursor-pointer
        "
        {...props}
      />
      {label && (
        <span className="ml-2 text-text-main font-regular">
          {label}
        </span>
      )}
    </label>
  );
};

/**
 * Badge/Tag
 * Para status e categorias
 */
export const Badge = ({ 
  children, 
  variant = 'default',
  className = '',
  ...props 
}) => {
  const variants = {
    default: 'bg-background text-text-main',
    success: 'bg-success bg-opacity-10 text-success',
    error: 'bg-error bg-opacity-10 text-error',
    warning: 'bg-warning bg-opacity-10 text-warning',
    primary: 'bg-primary bg-opacity-10 text-primary',
  };
  
  return (
    <span 
      className={`
        inline-flex items-center px-2 py-1 
        rounded text-xs font-semibold
        ${variants[variant]} ${className}
      `}
      {...props}
    >
      {children}
    </span>
  );
};

/**
 * FAB (Floating Action Button)
 * Botão circular azul com ícone
 */
export const FAB = ({ 
  icon, 
  onClick,
  className = '',
  ...props 
}) => {
  return (
    <button
      onClick={onClick}
      className={`
        fixed bottom-6 right-6 
        w-14 h-14 
        bg-primary text-white 
        rounded-full shadow-card hover:shadow-card-hover
        flex items-center justify-center
        transition-all duration-200
        active:scale-95
        z-50
        ${className}
      `}
      {...props}
    >
      {icon}
    </button>
  );
};

/**
 * Bottom Navigation
 * Barra de navegação inferior com 4 itens
 */
export const BottomNavigation = ({ items, activeIndex, onItemClick }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border z-40">
      <div className="flex justify-around items-center h-16">
        {items.map((item, index) => (
          <button
            key={index}
            onClick={() => onItemClick(index)}
            className={`
              flex flex-col items-center justify-center
              flex-1 h-full
              transition-all duration-200
              ${activeIndex === index ? 'text-primary' : 'text-text-secondary'}
            `}
          >
            <div className="text-2xl mb-1">{item.icon}</div>
            <span className="text-xs font-regular">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

