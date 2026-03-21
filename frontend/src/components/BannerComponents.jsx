/**
 * 📢 SISTEMA DE BANNERS DE ANUNCIANTES
 * Bancos, Financeiras, Empresas de Crédito e Financiamento
 */

import React, { useState, useEffect } from 'react';

/**
 * BannerCarousel - Componente para exibir banners rotativos
 * Posição: Topo do Dashboard, PropertyList, ClientList
 */
export function BannerCarousel() {
  const [banners, setBanners] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    
    const fetchBanners = async () => {
      try {
        const response = await fetch('/api/banners?status=active&position=carousel&limit=10', {
          signal: controller.signal
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        setBanners(data.data || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setBanners([]);
        }
      } finally {
        clearTimeout(timeout);
        setLoading(false);
      }
    };
    
    fetchBanners();
    return () => controller.abort();
  }, []);

  // Auto-rotação
  useEffect(() => {
    if (!autoPlay || banners.length === 0) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000); // 5 segundos por banner

    return () => clearInterval(timer);
  }, [autoPlay, banners.length]);

  if (loading || banners.length === 0) return null;

  const current = banners[currentIndex];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '150px',
        marginBottom: '20px',
        borderRadius: '12px',
        overflow: 'hidden',
        backgroundColor: '#f5f5f5',
        cursor: 'pointer',
      }}
      onMouseEnter={() => setAutoPlay(false)}
      onMouseLeave={() => setAutoPlay(true)}
    >
      {/* Banner Image */}
      <img
        src={current.imageUrl}
        alt={current.title}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />

      {/* Overlay com Info */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
          padding: '10px 15px',
          color: 'white',
        }}
      >
        <h4 style={{ margin: '0 0 5px 0', fontSize: '14px', fontWeight: 'bold' }}>
          {current.title}
        </h4>
        <p style={{ margin: 0, fontSize: '12px' }}>{current.subtitle}</p>
      </div>

      {/* Navigation Dots */}
      <div
        style={{
          position: 'absolute',
          bottom: '10px',
          right: '15px',
          display: 'flex',
          gap: '6px',
        }}
      >
        {banners.map((_, idx) => (
          <div
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: idx === currentIndex ? '#fff' : 'rgba(255,255,255,0.5)',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </div>

      {/* CTA Button */}
      {current.ctaUrl && (
        <a
          href={current.ctaUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            position: 'absolute',
            bottom: '15px',
            left: '15px',
            padding: '8px 16px',
            backgroundColor: '#2D7FD1',
            color: 'white',
            borderRadius: '6px',
            textDecoration: 'none',
            fontSize: '12px',
            fontWeight: 'bold',
            transition: 'all 0.3s ease',
          }}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = '#1e5aa8';
            e.target.style.transform = 'scale(1.05)';
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = '#2D7FD1';
            e.target.style.transform = 'scale(1)';
          }}
        >
          {current.ctaText || 'Saiba Mais'}
        </a>
      )}
    </div>
  );
}

/**
 * BannerGrid - Grid de banners estáticos (como apps financeiros)
 * Posição: Abaixo do menu principal, sidebar
 */
export function BannerGrid() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const response = await fetch('/api/banners?status=active&position=grid');
      const data = await response.json();
      setBanners(data.data || []);
    } catch (err) {
      console.error('Erro ao buscar banners:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || banners.length === 0) return null;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px',
        marginBottom: '20px',
      }}
    >
      {banners.map((banner) => (
        <BannerCard key={banner._id} banner={banner} />
      ))}
    </div>
  );
}

/**
 * BannerCard - Card individual de banner
 */
function BannerCard({ banner }) {
  const [hover, setHover] = useState(false);

  return (
    <a
      href={banner.ctaUrl || '#'}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'block',
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: '#fff',
        border: '1px solid #eee',
        transition: 'all 0.3s ease',
        transform: hover ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hover ? '0 8px 16px rgba(0,0,0,0.1)' : '0 2px 4px rgba(0,0,0,0.05)',
        cursor: 'pointer',
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* Logo/Image */}
      <div
        style={{
          height: '80px',
          backgroundColor: banner.backgroundColor || '#f5f5f5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <img
          src={banner.logoUrl}
          alt={banner.title}
          style={{
            maxWidth: '80%',
            maxHeight: '60px',
            objectFit: 'contain',
          }}
        />
      </div>

      {/* Info */}
      <div style={{ padding: '8px' }}>
        <h5
          style={{
            margin: '0 0 4px 0',
            fontSize: '12px',
            fontWeight: 'bold',
            color: '#333',
          }}
        >
          {banner.title}
        </h5>
        <p
          style={{
            margin: 0,
            fontSize: '10px',
            color: '#999',
          }}
        >
          {banner.category}
        </p>
      </div>
    </a>
  );
}

/**
 * BannerSidebar - Banners em sidebar (como mobile banking)
 * Posição: Lateral em telas grandes, colapsível em mobile
 */
export function BannerSidebar() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const response = await fetch('/api/banners?status=active&position=sidebar');
      const data = await response.json();
      setBanners(data.data || []);
    } catch (err) {
      console.error('Erro ao buscar banners:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || banners.length === 0) return null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      {banners.slice(0, 3).map((banner) => (
        <BannerVerticalCard key={banner._id} banner={banner} />
      ))}
    </div>
  );
}

/**
 * BannerVerticalCard - Card vertical para sidebar
 */
function BannerVerticalCard({ banner }) {
  const [hover, setHover] = useState(false);

  return (
    <a
      href={banner.ctaUrl || '#'}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'block',
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: '#fff',
        border: '1px solid #eee',
        transition: 'all 0.3s ease',
        transform: hover ? 'translateX(-4px)' : 'translateX(0)',
        boxShadow: hover ? '0 4px 12px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)',
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* Banner Horizontal */}
      <div
        style={{
          background: `linear-gradient(135deg, ${banner.backgroundColor || '#2D7FD1'}, ${banner.accentColor || '#1e5aa8'})`,
          padding: '12px',
          color: 'white',
          minHeight: '80px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {banner.logoUrl && (
          <img
            src={banner.logoUrl}
            alt={banner.title}
            style={{
              width: '100%',
              maxHeight: '30px',
              objectFit: 'contain',
              marginBottom: '8px',
            }}
          />
        )}
        <h6
          style={{
            margin: '0 0 4px 0',
            fontSize: '11px',
            fontWeight: 'bold',
          }}
        >
          {banner.title}
        </h6>
        <p
          style={{
            margin: 0,
            fontSize: '10px',
            opacity: 0.9,
          }}
        >
          {banner.subtitle}
        </p>
      </div>
    </a>
  );
}

/**
 * BannerPromocional - Banner grande para promoções especiais
 * Posição: Destaque em PropertyList, FinancingSimulator
 */
export function BannerPromocional() {
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBanner();
  }, []);

  const fetchBanner = async () => {
    try {
      const response = await fetch('/api/banners?status=active&position=promocional&limit=1');
      const data = await response.json();
      if (data.data && data.data.length > 0) {
        setBanner(data.data[0]);
      }
    } catch (err) {
      console.error('Erro ao buscar banner:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !banner) return null;

  return (
    <div
      style={{
        borderRadius: '12px',
        overflow: 'hidden',
        marginBottom: '20px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        position: 'relative',
      }}
    >
      {/* Background Image */}
      {banner.backgroundImageUrl && (
        <div
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backgroundImage: `url(${banner.backgroundImageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.3,
            zIndex: 0,
          }}
        />
      )}

      {/* Content */}
      <div
        style={{
          padding: '30px',
          background: `linear-gradient(135deg, ${banner.backgroundColor || '#2D7FD1'}, ${banner.accentColor || '#1e5aa8'})`,
          color: 'white',
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          minHeight: '150px',
        }}
      >
        {/* Logo */}
        {banner.logoUrl && (
          <img
            src={banner.logoUrl}
            alt={banner.title}
            style={{
              maxWidth: '100px',
              maxHeight: '80px',
              objectFit: 'contain',
              flexShrink: 0,
            }}
          />
        )}

        {/* Texto */}
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '20px', fontWeight: 'bold' }}>
            {banner.title}
          </h3>
          <p style={{ margin: '0 0 15px 0', fontSize: '14px', opacity: 0.95 }}>
            {banner.description}
          </p>
          {banner.ctaUrl && (
            <a
              href={banner.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                padding: '10px 20px',
                backgroundColor: 'white',
                color: banner.backgroundColor || '#2D7FD1',
                borderRadius: '6px',
                textDecoration: 'none',
                fontWeight: 'bold',
                fontSize: '13px',
                transition: 'all 0.3s ease',
              }}
              onMouseOver={(e) => {
                e.target.style.transform = 'scale(1.05)';
                e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
              }}
              onMouseOut={(e) => {
                e.target.style.transform = 'scale(1)';
                e.target.style.boxShadow = 'none';
              }}
            >
              {banner.ctaText || 'Acessar'}
            </a>
          )}
        </div>
      </div>

      {/* Badge */}
      {banner.badge && (
        <div
          style={{
            position: 'absolute',
            top: '15px',
            right: '15px',
            backgroundColor: '#ff6b6b',
            color: 'white',
            padding: '6px 12px',
            borderRadius: '20px',
            fontSize: '11px',
            fontWeight: 'bold',
            zIndex: 2,
          }}
        >
          {banner.badge}
        </div>
      )}
    </div>
  );
}

/**
 * Hook para gerenciar banners
 */
export function useBanners(position = null, limit = null) {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        let url = '/api/banners?status=active';
        if (position) url += `&position=${position}`;
        if (limit) url += `&limit=${limit}`;

        const response = await fetch(url);
        const data = await response.json();
        setBanners(data.data || []);
      } catch (err) {
        setError(err.message);
        console.error('Erro ao buscar banners:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBanners();
  }, [position, limit]);

  return { banners, loading, error };
}

