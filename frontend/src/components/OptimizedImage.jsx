import React, { useState } from 'react';

/**
 * Componente otimizado para imagens com lazy loading e fallback
 * Reduz tamanho do bundle e melhora performance
 */
const OptimizedImage = ({ 
  src, 
  alt = '', 
  width = '100%', 
  height = 'auto',
  maxWidth = '240px',
  objectFit = 'contain',
  loading = 'lazy',
  placeholderColor = '#f0f0f0',
  className = '',
  style = {},
  onLoad = () => {},
  onError = () => {},
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(false);

  const handleLoad = (e) => {
    setIsLoaded(true);
    onLoad(e);
  };

  const handleError = (e) => {
    setError(true);
    onError(e);
    console.error(`Erro ao carregar imagem: ${src}`);
  };

  if (error) {
    return (
      <div style={{
        width: maxWidth,
        height: '100px',
        background: placeholderColor,
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#999',
        fontSize: '12px',
        ...style
      }}>
        Imagem não disponível
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      className={className}
      onLoad={handleLoad}
      onError={handleError}
      style={{
        width,
        height,
        maxWidth,
        objectFit,
        opacity: isLoaded ? 1 : 0.8,
        transition: 'opacity 0.3s ease',
        ...style
      }}
    />
  );
};

export default OptimizedImage;

