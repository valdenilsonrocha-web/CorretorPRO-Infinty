import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { borderRadius } from '../config/designSystem';

const containerStyle = {
  marginBottom: '14px',
  background: '#ffffff',
  border: '1px solid #e5e7eb',
  borderRadius,
  padding: '10px 12px'
};

const baseButtonStyle = {
  minHeight: '36px',
  padding: '8px 10px',
  borderRadius,
  border: '1px solid #dbe3ef',
  background: '#f8fafc',
  color: '#0f2744',
  cursor: 'pointer',
  fontWeight: 700,
  fontSize: '13px'
};

const activeButtonStyle = {
  border: '1px solid #0A60FF',
  background: '#eaf2ff',
  color: '#0A60FF'
};

const moreGridStyle = {
  marginTop: '10px',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: '8px'
};

const normalizeKey = (value) => String(value || '').toLowerCase();

const getHomeRoute = () => {
  if (typeof window === 'undefined') return '/dashboard';
  const userType = localStorage.getItem('userType');
  const tipoAnunciante = localStorage.getItem('tipoAnunciante');
  if (userType === 'advertiser_individual') return '/proprietario';
  if (userType === 'builder') {
    if (tipoAnunciante === 'imobiliaria') return '/imobiliaria';
    return '/anunciante';
  }
  return '/dashboard';
};

const OperationalMainNav = ({ active = 'inicio', activeMore = '' }) => {
  const navigate = useNavigate();
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const userType = typeof window !== 'undefined' ? localStorage.getItem('userType') : null;
  const isBuilder = userType === 'builder';
  const isAdvertiser = userType === 'advertiser_individual';

  const primaryItems = useMemo(() => ([
    { key: 'inicio', label: 'Inicio', path: getHomeRoute() },
    { key: 'leads', label: 'Leads', path: '/clients' },
    { key: 'imoveis', label: 'Imoveis', path: '/properties' },
    { key: 'agenda', label: 'Agenda', path: '/meu-dia' }
  ]), []);

  const moreItems = useMemo(() => {
    const items = [
      { key: 'anuncios', label: 'Anuncios', path: '/anuncios' },
      { key: 'propostas', label: 'Propostas', path: '/proposals' },
      { key: 'relatorios', label: 'Relatorios', path: '/analytics' },
      { key: 'coach', label: 'IA Coach', path: '/coach-ia' },
      { key: 'configuracoes', label: 'Configuracoes', path: '/settings' }
    ];

    if (isBuilder) {
      items.unshift({ key: 'anunciantes', label: 'Anunciantes', path: '/anunciantes' });
      items.splice(3, 0, { key: 'empreendimentos', label: 'Empreendimentos', path: '/enterprise' });
      items.push({ key: 'espelho', label: 'Espelho (empreendimentos)', path: '/espelho-vendas' });
    }

    if (isAdvertiser) {
      items.splice(1, 0, { key: 'anuncios_prop', label: 'Meus Anuncios', path: '/anuncios' });
    }

    return items;
  }, [isBuilder, isAdvertiser]);

  const isMoreActive = normalizeKey(active) === 'mais' || Boolean(activeMore);

  const handlePrimaryClick = (path) => {
    setShowMoreMenu(false);
    navigate(path);
  };

  return (
    <div style={containerStyle}>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {primaryItems.map((item) => {
          const isActive = normalizeKey(active) === item.key;
          return (
            <button
              key={item.key}
              onClick={() => handlePrimaryClick(item.path)}
              style={isActive ? { ...baseButtonStyle, ...activeButtonStyle } : baseButtonStyle}
            >
              {item.label}
            </button>
          );
        })}
        <button
          onClick={() => setShowMoreMenu((prev) => !prev)}
          style={isMoreActive ? { ...baseButtonStyle, ...activeButtonStyle, fontWeight: 800 } : { ...baseButtonStyle, fontWeight: 800 }}
        >
          Mais
        </button>
      </div>

      {showMoreMenu && (
        <div style={moreGridStyle}>
          {moreItems.map((item) => {
            const isActive = normalizeKey(activeMore) === item.key;
            return (
              <button
                key={item.key}
                onClick={() => navigate(item.path)}
                style={isActive ? { ...baseButtonStyle, ...activeButtonStyle } : baseButtonStyle}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OperationalMainNav;
