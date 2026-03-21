import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import MonoIcon from '../MonoIcon';
import { colors, borderRadius } from '../../config/designSystem';
import { MAIN_NAV_ITEMS } from '../../constants/mainNavigation';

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

const MobileBottomNav = ({ active = 'inicio' }) => {
  const navigate = useNavigate();
  const navItems = useMemo(() => MAIN_NAV_ITEMS.map((item) =>
    item.key === 'inicio' ? { ...item, path: getHomeRoute() } : item
  ), []);

  return (
    <nav
      aria-label="Navegacao principal"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        height: '68px',
        background: '#fff',
        borderTop: `1px solid ${colors.border}`,
        zIndex: 1200,
        boxShadow: '0 -4px 12px rgba(23, 43, 77, 0.06)'
      }}
    >
      <div
        style={{
          maxWidth: '640px',
          margin: '0 auto',
          height: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '4px',
          padding: '6px 8px max(6px, env(safe-area-inset-bottom))'
        }}
      >
        {navItems.map((item) => {
          const isActive = item.key === active;
          return (
            <button
              key={item.key}
              aria-label={item.label}
              onClick={() => navigate(item.path)}
              style={{
                minHeight: '44px',
                border: 'none',
                borderRadius,
                background: isActive ? '#EAF2FF' : 'transparent',
                color: isActive ? colors.primary : colors.textSecondary,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                fontSize: '11px',
                fontWeight: isActive ? 700 : 600,
                padding: '4px 6px',
                boxShadow: 'none'
              }}
            >
              <MonoIcon name={item.icon} size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
