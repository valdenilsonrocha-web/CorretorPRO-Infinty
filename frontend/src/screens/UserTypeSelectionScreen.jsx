import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';

const UserTypeSelectionScreen = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSelectType = (type) => {
    setLoading(true);
    // Salvar tipo de usuário em localStorage
    localStorage.setItem('userType', type);
    localStorage.setItem('isAuthenticated', 'true');
    
    // Navegar para o dashboard apropriado
    if (type === 'construtor') {
      navigate('/construtora');
    } else {
      navigate('/dashboard');
    }
  };

  const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: `linear-gradient(135deg, #0f2744 0%, #1a4d8f 50%, ${colors.primary} 100%)`,
    padding: spacing.md,
  };

  const contentStyle = {
    textAlign: 'center',
    maxWidth: '800px',
    width: '100%',
  };

  const titleStyle = {
    color: colors.surface,
    fontSize: 'clamp(28px, 5vw, 48px)',
    fontWeight: '700',
    marginBottom: '15px',
    textShadow: '0 2px 10px rgba(0,0,0,0.3)',
  };

  const subtitleStyle = {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 'clamp(16px, 3vw, 24px)',
    marginBottom: '50px',
    fontWeight: '300',
  };

  const cardsContainerStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '30px',
    marginBottom: '40px',
  };

  const cardStyle = (isActive) => ({
    background: 'rgba(255,255,255,0.95)',
    borderRadius: '16px',
    padding: '40px 30px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    border: isActive ? '3px solid #ffd700' : '2px solid transparent',
    boxShadow: isActive 
      ? '0 20px 40px rgba(0,0,0,0.2), 0 0 30px rgba(255,215,0,0.3)'
      : '0 10px 30px rgba(0,0,0,0.15)',
    transform: isActive ? 'scale(1.05)' : 'scale(1)',
    ':hover': {
      transform: 'scale(1.05)',
      boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
    },
  });

  const iconStyle = {
    fontSize: '64px',
    marginBottom: spacing.md,
    display: 'block',
  };

  const cardTitleStyle = {
    fontSize: 'clamp(22px, 4vw, 32px)',
    fontWeight: '700',
    color: '#0f2744',
    marginBottom: '15px',
  };

  const cardDescriptionStyle = {
    color: colors.textSecondary,
    fontSize: '14px',
    lineHeight: '1.6',
    marginBottom: '30px',
    minHeight: '80px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  const featureListStyle = {
    textAlign: 'left',
    marginBottom: '30px',
    fontSize: '13px',
    color: '#555',
  };

  const featureItemStyle = {
    padding: '8px 0',
    borderBottom: '1px solid #f0f0f0',
  };

  const featureItemLastStyle = {
    padding: '8px 0',
  };

  const buttonStyle = (isActive) => ({
    background: isActive ? '#ffd700' : colors.primary,
    color: isActive ? colors.textMain : colors.surface,
    border: 'none',
    padding: '14px 32px',
    borderRadius,
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    width: '100%',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  });

  const backButtonStyle = {
    color: colors.surface,
    background: 'rgba(255,255,255,0.1)',
    border: '2px solid rgba(255,255,255,0.3)',
    padding: '12px 24px',
    borderRadius,
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    marginTop: '40px',
  };

  return (
    <div style={containerStyle}>
      {/* Animated background elements */}
      <div style={{
        position: 'absolute',
        top: '-10%',
        right: '-5%',
        width: '600px',
        height: '600px',
        background: 'radial-gradient(circle, rgba(243, 156, 18, 0.15) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        animation: 'float 6s ease-in-out infinite',
        zIndex: 0
      }}></div>

      <div style={{
        position: 'relative',
        zIndex: 10,
      }}>
        <div style={contentStyle}>
          <h1 style={titleStyle}>🎯 Bem-vindo ao CorretorPRO!</h1>
          <p style={subtitleStyle}>Escolha seu tipo de perfil para começar</p>

          <div style={cardsContainerStyle}>
            {/* Corretor Card */}
            <div 
              style={cardStyle(false)}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <span style={iconStyle}>👤</span>
              <h2 style={cardTitleStyle}>Corretor</h2>
              <p style={cardDescriptionStyle}>
                Gerencie seus clientes, imóveis e vendas com nossa plataforma intuitiva
              </p>
              <div style={featureListStyle}>
                <div style={featureItemStyle}>✓ Dashboard de Vendas</div>
                <div style={featureItemStyle}>✓ Gestão de Clientes</div>
                <div style={featureItemStyle}>✓ Pipeline Visual</div>
                <div style={featureItemStyle}>✓ Propostas Automáticas</div>
                <div style={featureItemStyle}>✓ Analytics & Metas</div>
                <div style={featureItemLastStyle}>✓ Gamificação</div>
              </div>
              <button
                style={buttonStyle(false)}
                onClick={() => handleSelectType('corretor')}
                disabled={loading}
              >
                {loading ? 'Carregando...' : 'Começar como Corretor'}
              </button>
            </div>

            {/* Construtor Card */}
            <div 
              style={{
                ...cardStyle(true),
                border: `3px solid ${colors.primary}`
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <span style={iconStyle}>🏗️</span>
              <h2 style={cardTitleStyle}>Construtor/Imobiliária</h2>
              <p style={cardDescriptionStyle}>
                Suite Enterprise para gerenciar empreendimentos e múltiplas filiais
              </p>
              <div style={featureListStyle}>
                <div style={featureItemStyle}>✓ Gestão de Estoque</div>
                <div style={featureItemStyle}>✓ Pipeline de Projetos</div>
                <div style={featureItemStyle}>✓ Simulador Financeiro</div>
                <div style={featureItemStyle}>✓ Business Intelligence</div>
                <div style={featureItemStyle}>✓ Multi-filial</div>
                <div style={featureItemLastStyle}>✓ Integração ERP</div>
              </div>
              <button
                style={buttonStyle(true)}
                onClick={() => handleSelectType('construtor')}
                disabled={loading}
              >
                {loading ? 'Carregando...' : 'Acessar Suite Enterprise'}
              </button>
            </div>
          </div>

          <button
            style={backButtonStyle}
            onClick={() => window.history.back()}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          >
            ← Voltar
          </button>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  );
};

export default UserTypeSelectionScreen;
