import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const DashboardScreen = () => {
  const navigate = useNavigate();

  const brandGradients = {
    primary: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    secondary: `linear-gradient(135deg, ${colors.warning} 0%, #FFB84D 100%)`,
    accent: `linear-gradient(135deg, ${colors.success} 0%, #34D399 100%)`,
    purple: 'linear-gradient(135deg, #8e44ad 0%, #9b59b6 100%)',
    slate: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)',
    error: `linear-gradient(135deg, ${colors.error} 0%, #F87171 100%)`
  };

  const menuItems = [
    { label: 'Imóveis', path: '/properties', icon: 'home', gradient: brandGradients.primary },
    { label: 'Clientes', path: '/clients', icon: 'handshake', gradient: brandGradients.accent },
    { label: 'Pipeline', path: '/pipeline', icon: 'chart', gradient: brandGradients.secondary, isNew: true },
    { label: 'Propostas', path: '/proposals', icon: 'file', gradient: brandGradients.primary, isNew: true },
    { label: 'Tarefas', path: '/tasks', icon: 'check', gradient: brandGradients.error, isNew: true },
    { label: 'Analytics', path: '/analytics', icon: 'analytics', gradient: brandGradients.secondary, isNew: true },
    { label: 'Metas', path: '/goals', icon: 'target', gradient: brandGradients.accent, isNew: true },
    { label: 'Gamificação', path: '/gamification', icon: 'trophy', gradient: brandGradients.purple, isNew: true },
    { label: 'Simulador', path: '/financing', icon: 'money', gradient: brandGradients.secondary },
    { label: 'Minha Equipe', path: '/team', icon: 'team', gradient: brandGradients.purple, isTeamFeature: true },
    { label: 'Planos', path: '/subscription', icon: 'card', gradient: brandGradients.slate },
    { label: 'Treinamento', path: '/lessons', icon: 'cap', gradient: brandGradients.error },
    { label: 'Suporte IA', path: '/support', icon: 'bot', gradient: brandGradients.purple },
    { label: 'Configurações', path: '/settings', icon: 'settings', gradient: brandGradients.slate },
  ];

  return (
    <div style={{ 
      height: '100vh',
      background: `linear-gradient(135deg, #0f2744 0%, #1a4d8f 50%, ${colors.primary} 100%)`,
      position: 'relative',
      overflow: 'auto',
      fontFamily: typography.fontFamily,
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <header style={{ 
        background: `rgba(10, 96, 255, 0.9)`,
        backdropFilter: 'blur(20px)',
        color: colors.surface, 
        padding: `${spacing.sm} 20px`, 
        boxShadow: shadows.cardHover,
        borderRadius: '0 0 20px 20px',
        position: 'relative',
        zIndex: 10,
        border: `1px solid rgba(255, 255, 255, 0.1)`,
        flexShrink: 0,
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MonoIcon name="chart" size={18} />
            CorretorPRO
          </h1>
          <button
            onClick={() => window.location.href = '/login'}
            style={{
              padding: `8px 16px`,
              background: brandGradients.secondary,
              color: colors.surface,
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '12px',
              boxShadow: shadows.cardHover,
              transition: transitions.base,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <MonoIcon name="logout" size={14} />
              Sair
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '1400px', margin: '0 auto', width: '100%', padding: `${spacing.sm} 20px`, position: 'relative', zIndex: 1, flex: 1 }}>
        <h2 style={{ 
          color: colors.surface, 
          marginBottom: spacing.xs,
          marginTop: 0,
          fontSize: '24px',
          fontWeight: '800',
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            Bem-vindo!
            <MonoIcon name="wave" size={18} />
          </span>
        </h2>

        {/* Menu Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' }}>
          {menuItems.map((item, idx) => (
            <div
              key={idx}
              onClick={() => navigate(item.path)}
              style={{
                background: item.gradient,
                borderRadius: borderRadius,
                padding: `${spacing.md} ${spacing.sm}`,
                color: colors.surface,
                cursor: 'pointer',
                transition: transitions.base,
                border: `2px solid rgba(255, 255, 255, 0.1)`,
                boxShadow: shadows.card,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '140px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = shadows.cardHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = shadows.card;
              }}
            >
              <div style={{ marginBottom: '8px' }}>
                <MonoIcon name={item.icon} size={28} />
              </div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: '600' }}>
                {item.label}
              </h3>
              {item.isNew && (
                <span style={{
                  display: 'inline-block',
                  marginTop: '2px',
                  background: colors.error,
                  color: colors.surface,
                  padding: '2px 6px',
                  borderRadius: '12px',
                  fontSize: '8px',
                  fontWeight: '700',
                }}>
                  NOVO
                </span>
              )}
            </div>
          ))}
        </div>
      </main>

      <footer style={{
        textAlign: 'center',
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: '10px',
        padding: '8px 20px',
        letterSpacing: '0.2px',
        flexShrink: 0,
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      }}>
        © 2026 VALDENILSON ROCHA. TODOS OS DIREITOS RESERVADOS.
      </footer>
    </div>
  );
};

export default DashboardScreen;

