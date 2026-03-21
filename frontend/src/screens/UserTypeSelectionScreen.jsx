import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const isBrokerAdvertiserProfile = (tipoAnunciante) => String(tipoAnunciante || '').trim().toLowerCase() === 'corretor_autonomo';

const isBuilderAdvertiserProfile = (tipoAnunciante) => {
  const normalizedTipo = String(tipoAnunciante || '').trim().toLowerCase();
  return normalizedTipo === 'construtora_incorporadora' || normalizedTipo === 'imobiliaria';
};

const toNormalizedUserType = (value) => {
  const normalized = String(value || '').trim().toLowerCase();
  if (normalized === 'builder' || normalized === 'construtor' || normalized === 'construtora') return 'builder';
  if (normalized === 'advertiser_individual' || normalized === 'proprietario') return 'advertiser_individual';
  return 'broker';
};

const UserTypeSelectionScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Se o usuário já tem um tipo definido, redirecionar automaticamente
  useEffect(() => {
    const forceSelection = new URLSearchParams(location.search).get('force') === '1';
    if (forceSelection) return;

    const storedType = user?.userType || localStorage.getItem('userType');
    const tipoAnunciante = user?.tipoAnunciante || localStorage.getItem('tipoAnunciante');
    if (!storedType) return;

    if (isBrokerAdvertiserProfile(tipoAnunciante)) {
      localStorage.setItem('userType', 'broker');
      navigate('/dashboard', { replace: true });
      return;
    }

    const normalizedType = toNormalizedUserType(storedType);
    if (normalizedType === 'builder') {
      const tipo = String(tipoAnunciante || '').trim().toLowerCase();
      if (tipo === 'imobiliaria') {
        navigate('/imobiliaria', { replace: true });
      } else if (tipo === 'construtora_incorporadora') {
        navigate('/anunciante', { replace: true });
      } else {
        navigate('/anunciante/tipo', { replace: true });
      }
    } else if (normalizedType === 'advertiser_individual') {
      navigate('/proprietario', { replace: true });
    } else {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate, location.search]);

  const handleSelectType = (type) => {
    setLoading(true);
    let normalizedType = 'broker';
    if (type === 'construtor' || type === 'construtora' || type === 'builder') {
      normalizedType = 'builder';
    }
    if (type === 'anunciante' || type === 'advertiser') {
      normalizedType = 'advertiser_individual';
    }

    // Salvar tipo de usuário em localStorage
    localStorage.setItem('userType', normalizedType);
    localStorage.setItem('isAuthenticated', 'true');
    
    // Navegar para o dashboard apropriado
    if (normalizedType === 'builder') {
      const tipoAnunciante = user?.tipoAnunciante || localStorage.getItem('tipoAnunciante');
      const tipo = String(tipoAnunciante || '').trim().toLowerCase();
      if (tipo === 'imobiliaria') {
        navigate('/imobiliaria');
      } else if (tipo === 'construtora_incorporadora') {
        navigate('/anunciante');
      } else {
        localStorage.removeItem('tipoAnunciante');
        navigate('/anunciante/tipo');
      }
    } else if (normalizedType === 'advertiser_individual') {
      localStorage.removeItem('tipoAnunciante');
      navigate('/anunciante/tipo');
    } else {
      localStorage.removeItem('tipoAnunciante');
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
    borderRadius,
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
          <h1 style={{ ...titleStyle, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <MonoIcon name="target" size={26} />
            Bem-vindo ao CorretorPRO!
          </h1>
          <p style={subtitleStyle}>Escolha seu tipo de perfil para começar</p>

          <div style={cardsContainerStyle}>
            {/* Corretor Card */}
            <div 
              style={cardStyle(false)}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <span style={iconStyle}>
                <MonoIcon name="user" size={28} />
              </span>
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
              <span style={iconStyle}>
                <MonoIcon name="construction" size={28} />
              </span>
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

            {/* Anunciante Card */}
            <div
              style={cardStyle(false)}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <span style={iconStyle}>
                <MonoIcon name="megaphone" size={28} />
              </span>
              <h2 style={cardTitleStyle}>Anunciante</h2>
              <p style={cardDescriptionStyle}>
                Ideal para proprietários e anunciantes que querem publicar, captar leads e acompanhar resultados.
              </p>
              <div style={featureListStyle}>
                <div style={featureItemStyle}>✓ Gestão de Anúncios</div>
                <div style={featureItemStyle}>✓ Leads e Atendimento</div>
                <div style={featureItemStyle}>✓ Materiais de Divulgação</div>
                <div style={featureItemStyle}>✓ Simulador Comercial</div>
                <div style={featureItemStyle}>✓ BI de Campanhas</div>
                <div style={featureItemLastStyle}>✓ Fluxo Simplificado</div>
              </div>
              <button
                style={buttonStyle(false)}
                onClick={() => handleSelectType('anunciante')}
                disabled={loading}
              >
                {loading ? 'Carregando...' : 'Entrar como Anunciante'}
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

