import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import { getApiBaseUrl } from '../config/api.config';

const LoginScreen = ({ setIsAuthenticated }) => {
  const [mode, setMode] = useState('login'); // 'login' ou 'signup'
  const [selectedUserType, setSelectedUserType] = useState('corretor'); // 'corretor' ou 'construtor'
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup fields - Step 1
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    cpf: '',
    cnpj: '',
    phone: '',
    companyName: '',
    razaoSocial: '',
    nomeFantasia: '',
    inscricaoEstadual: '',
    responsavelLegal: '',
    isTeamLeader: false,
    teamName: '',
  });

  // Signup fields - Step 2 (Address)
  const [addressData, setAddressData] = useState({
    address: '',
    numero: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [loadingCep, setLoadingCep] = useState(false);

  // Plan selection
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [signupStep, setSignupStep] = useState(1); // 1: Personal, 2: Address, 3: Plan

  // Plans configuration
  const plans = [
    {
      id: 'pro',
      name: 'Pro',
      price: 'R$ 79',
      period: '/mês',
      color: colors.primary,
      features: [
        'Até 50 imóveis',
        'Dashboard completo',
        'Geração de conteúdo com IA',
        'Suporte por email',
        'Relatórios básicos',
      ],
    },
    {
      id: 'infinity',
      name: 'Infinity',
      price: 'R$ 149',
      period: '/mês',
      color: '#FF6B00',
      recommended: true,
      features: [
        'Imóveis ilimitados',
        'Dashboard avançado',
        'IA preditiva',
        'Suporte prioritário',
        'Relatórios avançados',
        'Integração com APIs',
      ],
    },
    {
      id: 'team',
      name: 'Team',
      price: 'R$ 299',
      period: '/mês',
      color: '#00B4D8',
      features: [
        'Tudo do Infinity',
        'Múltiplos usuários',
        'Gestão de equipe',
        'Análise concorrencial',
        'Suporte 24/7',
        'Consultoria dedicada',
      ],
    },
  ];

  // Máscaras de entrada
  const formatCPF = (value) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
      .slice(0, 14);
  };

  const formatCNPJ = (value) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2')
      .slice(0, 18);
  };

  const formatPhone = (value) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2')
      .slice(0, 14);
  };

  const formatZipCode = (value) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .slice(0, 9);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      if (!loginEmail || !loginPassword) {
        alert('Por favor, preencha email e senha');
        setLoading(false);
        return;
      }
      
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(`${getApiBaseUrl()}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: loginEmail.trim().toLowerCase(),
          password: loginPassword
        }),
        signal: controller.signal
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Falha no login');
        clearTimeout(timeout);
        return;
      }

      // Armazenar tokens
      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('userId', data.user.id);
      localStorage.setItem('userEmail', data.user.email);
      localStorage.setItem('userName', data.user.name);
      localStorage.setItem('plan', data.user.plan || 'pro');
      localStorage.setItem('role', data.user.role || 'corretor');
      localStorage.setItem('userType', selectedUserType);

      setIsAuthenticated(true);
      clearTimeout(timeout);
      
      // Redirecionar conforme tipo escolhido
      const nextRoute = selectedUserType === 'construtora' ? '/construtora' : '/dashboard';
      navigate(nextRoute);
    } catch (error) {
      if (error.name !== 'AbortError') {
        alert('Erro ao conectar ao servidor: ' + (error.message || 'Timeout'));
      }
    } finally {
      setLoading(false);
    }
  };

  // Signup step 1 handler
  const handleSignupStep1 = (e) => {
    e.preventDefault();
    
    if (signupData.password !== signupData.confirmPassword) {
      alert('As senhas não conferem');
      return;
    }

    if (signupData.password.length < 6) {
      alert('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    setSignupStep(2);
  };

  // Signup step 2 handler
  const handleSignupStep2 = (e) => {
    e.preventDefault();
    // Escolhe automaticamente plano enterprise para testes
    setSelectedPlan('enterprise');
    setSignupStep(3);
  };

  // Signup step 3 handler (Plan selection and final registration)
  const handleSignupStep3 = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      // Preparar dados completos
      const registrationData = {
        name: signupData.name,
        email: signupData.email.trim().toLowerCase(),
        password: signupData.password,
        cpf: signupData.cpf?.replace(/\D/g, ''),
        phone: signupData.phone?.replace(/\D/g, ''),
        plan: selectedPlan || 'infinity'
      };

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      // Fazer POST para /api/auth/register
      const response = await fetch(`${getApiBaseUrl()}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
        signal: controller.signal
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Falha no registro');
        clearTimeout(timeout);
        return;
      }

      // Armazenar tokens
      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('userId', data.user.id);
      localStorage.setItem('userEmail', data.user.email);
      localStorage.setItem('userName', data.user.name);
      localStorage.setItem('plan', data.user.plan || 'infinity');
      localStorage.setItem('role', data.user.role || 'corretor');
      localStorage.setItem('userType', selectedUserType);
      clearTimeout(timeout);
      
      setIsAuthenticated(true);
      navigate('/dashboard');
    } catch (error) {
      if (error.name !== 'AbortError') {
        alert('Erro ao registrar usuário: ' + (error.message || 'Timeout'));
      }
    } finally {
      setLoading(false);
    }
  };

  // Input change handlers
  const handleSignupChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Tratar checkbox
    if (type === 'checkbox') {
      setSignupData({ ...signupData, [name]: checked });
      return;
    }
    
    if (name === 'cpf') {
      setSignupData({ ...signupData, [name]: formatCPF(value) });
    } else if (name === 'cnpj') {
      setSignupData({ ...signupData, [name]: formatCNPJ(value) });
    } else if (name === 'phone') {
      setSignupData({ ...signupData, [name]: formatPhone(value) });
    } else {
      setSignupData({ ...signupData, [name]: value });
    }
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    if (name === 'zipCode') {
      const formatted = formatZipCode(value);
      setAddressData({ ...addressData, [name]: formatted });

      const digits = formatted.replace(/\D/g, '');
      if (digits.length === 8) {
        setLoadingCep(true);
        fetch(`https://viacep.com.br/ws/${digits}/json/`)
          .then((res) => res.json())
          .then((data) => {
            if (!data.erro) {
              setAddressData((prev) => ({
                ...prev,
                address: data.logradouro || prev.address,
                city: data.localidade || prev.city,
                state: data.uf || prev.state,
                bairro: data.bairro || prev.bairro,
              }));
            }
          })
          .catch(() => {})
          .finally(() => setLoadingCep(false));
      }
    } else {
      setAddressData({ ...addressData, [name]: value });
    }
  };

  const inputStyle = {
    padding: '12px',
    border: `1px solid ${colors.border}`,
    borderRadius,
    fontSize: '14px',
    width: '100%',
    boxSizing: 'border-box',
    marginBottom: '10px',
  };

  const buttonStyle = {
    padding: '12px',
    background: `linear-gradient(135deg, #1a4d8f 0%, ${colors.primary} 100%)`,
    color: colors.surface,
    border: 'none',
    cursor: 'pointer',
    borderRadius,
    fontSize: '15px',
    fontWeight: '700',
    width: '100%',
    marginTop: '8px',
    boxShadow: '0 4px 12px rgba(26, 77, 143, 0.2)',
    transition: 'all 0.3s ease',
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
  };

  const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: `linear-gradient(135deg, ${colors.primary} 0%, #1a4d8f 50%, ${colors.primary} 100%)`,
    padding: spacing.sm,
    position: 'relative',
    overflow: 'hidden',
  };

  const decorativeCircle = {
    position: 'absolute',
    borderRadius: '50%',
    opacity: 0.15,
    pointerEvents: 'none',
    filter: 'blur(60px)',
    animation: 'float 8s ease-in-out infinite',
  };

  // LOGIN MODE
  if (mode === 'login') {
    return (
      <div style={containerStyle}>
        {/* Marca d'água com logo */}
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          zIndex: 1,
        }}>
          {/* Logo watermark 1 */}
          <img 
            src="/logo.png" 
            alt="" 
            style={{
              position: 'absolute',
              opacity: 0.06,
              top: '-50px',
              right: '-100px',
              width: '500px',
              height: '500px',
              objectFit: 'contain',
              filter: 'blur(1px)',
              pointerEvents: 'none',
            }}
          />
          {/* Logo watermark 2 */}
          <img 
            src="/logo.png" 
            alt="" 
            style={{
              position: 'absolute',
              opacity: 0.04,
              bottom: '-80px',
              left: '-120px',
              width: '450px',
              height: '450px',
              objectFit: 'contain',
              filter: 'blur(1px)',
              pointerEvents: 'none',
            }}
          />
          {/* Logo watermark 3 */}
          <img 
            src="/logo.png" 
            alt="" 
            style={{
              position: 'absolute',
              opacity: 0.03,
              top: '25%',
              right: '5%',
              width: '350px',
              height: '350px',
              objectFit: 'contain',
              filter: 'blur(1px)',
              pointerEvents: 'none',
            }}
          />
        </div>
        
        {/* Decorative elements */}
        <div style={{ ...decorativeCircle, width: '400px', height: '400px', top: '-100px', left: '-100px', background: colors.warning }}></div>
        <div style={{ ...decorativeCircle, width: '300px', height: '300px', bottom: '-50px', right: '-50px', background: colors.success }}></div>
        
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(30px) saturate(180%)',
          WebkitBackdropFilter: 'blur(30px) saturate(180%)',
          padding: '30px 40px',
          borderRadius: '28px',
          boxShadow: '0 20px 80px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.2)',
          width: '100%',
          maxWidth: '440px',
          position: 'relative',
          zIndex: 10,
          border: '1px solid rgba(255, 255, 255, 0.3)',
        }}>
          {/* Logo/Banner - AUMENTADO */}
          <div style={{
            textAlign: 'center',
            marginBottom: '2px',
            backgroundColor: 'transparent',
            padding: '0px 0',
          }}>
            <img 
              src="/logo.png" 
              alt="CorretorPRO" 
              style={{
                maxWidth: '240px',
                width: '100%',
                height: 'auto',
                marginBottom: '2px',
                objectFit: 'contain',
                filter: 'drop-shadow(0 4px 12px rgba(10, 96, 255, 0.1))',
                transition: 'transform 0.3s ease',
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            />
            <h1 style={{ 
              margin: '0 0 6px 0', 
              fontSize: '28px', 
              fontWeight: 'bold', 
              background: 'linear-gradient(135deg, #0A60FF 0%, #0850D6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              CorretorPRO Infinity
            </h1>
            <p style={{ 
              margin: '0 0 16px 0', 
              fontSize: '14px', 
              color: '#42526E',
              fontWeight: '500',
              letterSpacing: '0.3px'
            }}>
              Plataforma de IA para Imóveis
            </p>
          </div>

          {/* User Type Selection Buttons */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
            marginBottom: '16px',
          }}>
            {/* Botão Corretor */}
            <button
              type="button"
              onClick={() => setSelectedUserType('corretor')}
              style={{
                padding: '10px 12px',
                background: selectedUserType === 'corretor' 
                  ? 'linear-gradient(135deg, #0f2744 0%, #1a4d8f 100%)'
                  : 'rgba(255, 255, 255, 0.8)',
                color: selectedUserType === 'corretor' ? colors.surface : '#0f2744',
                border: selectedUserType === 'corretor' ? 'none' : `2px solid ${colors.border}`,
                cursor: 'pointer',
                borderRadius,
                fontSize: '14px',
                fontWeight: 'bold',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: selectedUserType === 'corretor' 
                  ? '0 6px 16px rgba(15, 39, 68, 0.25)' 
                  : '0 2px 6px rgba(0, 0, 0, 0.08)',
                transform: selectedUserType === 'corretor' ? 'translateY(-2px)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (selectedUserType !== 'corretor') {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 1)';
                  e.currentTarget.style.borderColor = '#0f2744';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.12)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedUserType !== 'corretor') {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)';
                  e.currentTarget.style.borderColor = colors.border;
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.08)';
                }
              }}
            >
              <img 
                src="/Corretor.png" 
                alt="Corretor" 
                style={{ 
                  width: '22px', 
                  height: '22px',
                  objectFit: 'contain',
                  filter: selectedUserType === 'corretor' ? 'brightness(0) invert(1)' : 'none'
                }}
              />
              <span>Corretor</span>
            </button>

            {/* Botão Construtor */}
            <button
              type="button"
              onClick={() => setSelectedUserType('construtor')}
              style={{
                padding: '10px 12px',
                background: selectedUserType === 'construtor'
                  ? `linear-gradient(135deg, ${colors.warning} 0%, ${colors.warning} 100%)`
                  : 'rgba(255, 255, 255, 0.8)',
                color: selectedUserType === 'construtor' ? colors.surface : colors.warning,
                border: selectedUserType === 'construtor' ? 'none' : `2px solid ${colors.border}`,
                cursor: 'pointer',
                borderRadius,
                fontSize: '14px',
                fontWeight: 'bold',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: selectedUserType === 'construtor' 
                  ? '0 6px 16px rgba(243, 156, 18, 0.25)' 
                  : '0 2px 6px rgba(0, 0, 0, 0.08)',
                transform: selectedUserType === 'construtor' ? 'translateY(-2px)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (selectedUserType !== 'construtor') {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 1)';
                  e.currentTarget.style.borderColor = colors.warning;
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.12)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedUserType !== 'construtor') {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)';
                  e.currentTarget.style.borderColor = colors.border;
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.08)';
                }
              }}
            >
              <img 
                src="/Construtor.png" 
                alt="Construtor" 
                style={{ 
                  width: '22px', 
                  height: '22px',
                  objectFit: 'contain',
                  filter: selectedUserType === 'construtor' ? 'brightness(0) invert(1)' : 'none'
                }}
              />
              <span>Construtor</span>
            </button>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', color: '#42526E', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>
                📧 E-MAIL
              </label>
              <input
                type="email"
                placeholder="seu@email.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                style={{
                  ...inputStyle,
                  marginBottom: 0,
                  border: '1px solid #DFE1E6',
                  background: '#FFFFFF',
                  padding: '10px 12px',
                  fontSize: '13px',
                  borderRadius,
                  transition: 'all 0.2s ease',
                  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#0A60FF';
                  e.target.style.boxShadow = '0 0 0 3px rgba(10, 96, 255, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#DFE1E6';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', color: '#42526E', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>
                🔐 SENHA
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                style={{
                  ...inputStyle,
                  marginBottom: 0,
                  border: '1px solid #DFE1E6',
                  background: '#FFFFFF',
                  padding: '10px 12px',
                  fontSize: '13px',
                  borderRadius,
                  transition: 'all 0.2s ease',
                  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#0A60FF';
                  e.target.style.boxShadow = '0 0 0 3px rgba(10, 96, 255, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#DFE1E6';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Forgot Password Link - DESIGN SYSTEM */}
            <button
              type="button"
              onClick={() => {/* Recuperar senha */}}
              style={{
                background: 'none',
                border: 'none',
                color: '#0A60FF',
                cursor: 'pointer',
                fontSize: '13px',
                padding: '0 0 12px 0',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                textAlign: 'right',
                fontWeight: '500',
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#0850D6';
                e.target.style.textDecoration = 'underline';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#0A60FF';
                e.target.style.textDecoration = 'none';
              }}
            >
              Esqueceu a senha?
            </button>

            {/* Login Button - DESIGN SYSTEM */}
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '14px',
                background: loading ? '#BFDBFF' : 'linear-gradient(135deg, #0A60FF 0%, #0850D6 100%)',
                color: loading ? colors.textSecondary : colors.surface,
                border: 'none',
                cursor: loading ? 'default' : 'pointer',
                borderRadius,
                fontSize: '15px',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                boxShadow: loading ? 'none' : '0px 4px 12px rgba(10, 96, 255, 0.3)',
                transform: loading ? 'scale(1)' : 'scale(1)',
                marginBottom: '12px',
                letterSpacing: '0.5px',
              }}
              onMouseEnter={(e) => !loading && (e.target.style.boxShadow = '0px 6px 16px rgba(10, 96, 255, 0.4)')}
              onMouseLeave={(e) => !loading && (e.target.style.boxShadow = '0px 4px 12px rgba(10, 96, 255, 0.3)')}
            >
              {loading ? '⏳ ENTRANDO...' : '→ ENTRAR'}
            </button>

            {/* Google Login Button - Colorful Style */}
            <button
              type="button"
              onClick={() => {
                setIsAuthenticated(true);
                navigate('/dashboard');
              }}
              style={{
                padding: '13px',
                background: 'linear-gradient(135deg, #4285F4 0%, #EA4335 50%, #FBBC04 100%)',
                color: colors.surface,
                border: 'none',
                cursor: 'pointer',
                borderRadius,
                fontSize: '14px',
                fontWeight: 'bold',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                boxShadow: '0 4px 15px rgba(66, 133, 244, 0.3)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(66, 133, 244, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(66, 133, 244, 0.3)';
              }}
            >
              <span style={{ fontSize: '18px' }}>🔍</span>
              Entrar com Google
            </button>
          </form>

          <p style={{ textAlign: 'center', color: '#42526E', fontSize: '14px', margin: '22px 0 0 0', paddingTop: '20px', borderTop: '1px solid #DFE1E6' }}>
            Não tem uma conta?{' '}
            <button
              onClick={() => {
                setMode('signup');
                setSignupStep(1);
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#0A60FF',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#0850D6';
                e.target.style.textDecoration = 'underline';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#0A60FF';
                e.target.style.textDecoration = 'none';
              }}
            >
              Cadastre-se aqui
            </button>
          </p>

          {/* Footer - Copyright */}
          <div style={{
            textAlign: 'center',
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: '1px solid #DFE1E6',
          }}>
            <p style={{
              margin: '0',
              fontSize: '11px',
              color: '#9EA6B0',
              fontWeight: '400',
              letterSpacing: '0.3px',
            }}>
              © 2026 VALDENILSON ROCHA. TODOS OS DIREITOS RESERVADOS.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // SIGNUP MODE - STEP 1: PERSONAL DATA
  if (mode === 'signup' && signupStep === 1) {
    return (
      <div style={containerStyle}>
        {/* Decorative elements */}
        <div style={{ ...decorativeCircle, width: '400px', height: '400px', top: '-100px', left: '-100px', background: '#00D9FF' }}></div>
        <div style={{ ...decorativeCircle, width: '300px', height: '300px', bottom: '-50px', right: '-50px', background: '#FF6B9D' }}></div>
        
        <div style={{
          background: colors.surface,
          padding: '40px',
          borderRadius: '20px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          width: '100%',
          maxWidth: '450px',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
          zIndex: 10,
        }}>
          <div style={{ textAlign: 'center', marginBottom: spacing.md }}>
            <img 
              src="/baner.png" 
              alt="CorretorPRO" 
              style={{
                maxWidth: '220px',
                width: '100%',
                height: 'auto',
                marginBottom: '10px',
                objectFit: 'contain',
                filter: 'drop-shadow(0 4px 12px rgba(26, 77, 143, 0.2))',
              }}
            />
          </div>
          <h1 style={{ textAlign: 'center', color: '#1a1a2e', marginBottom: '5px', fontSize: '24px', fontWeight: 'bold' }}>
            📋 Criar Conta
          </h1>
          <p style={{ textAlign: 'center', color: colors.textSecondary, marginBottom: '25px', fontSize: '13px' }}>
            Passo 1 de 3: Informações Pessoais
          </p>

          {/* Progress bar */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '25px' }}>
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                style={{
                  flex: 1,
                  height: '5px',
                  background: step <= signupStep ? 'linear-gradient(90deg, #00D9FF 0%, #0099FF 100%)' : '#f0f0f0',
                  borderRadius: '3px',
                  transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>

          <form onSubmit={handleSignupStep1} style={{ display: 'flex', flexDirection: 'column' }}>
            {selectedUserType === 'corretor' ? (
              // Campos para Pessoa Física (Corretor)
              <>
                <input
                  type="text"
                  name="name"
                  placeholder="👤 Seu Nome Completo"
                  value={signupData.name}
                  onChange={handleSignupChange}
                  required
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
                <input
                  type="email"
                  name="email"
                  placeholder="📧 Seu E-mail"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  required
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
                <input
                  type="text"
                  name="cpf"
                  placeholder="🆔 CPF (000.000.000-00)"
                  value={signupData.cpf}
                  onChange={handleSignupChange}
                  required
                  maxLength="14"
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
                <input
                  type="text"
                  name="phone"
                  placeholder="📱 Celular ((00) 00000-0000)"
                  value={signupData.phone}
                  onChange={handleSignupChange}
                  required
                  maxLength="14"
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
                <input
                  type="text"
                  name="companyName"
                  placeholder="🏢 Nome da Empresa (Opcional)"
                  value={signupData.companyName}
                  onChange={handleSignupChange}
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
              </>
            ) : (
              // Campos para Pessoa Jurídica (Construtor)
              <>
                <input
                  type="text"
                  name="razaoSocial"
                  placeholder="🏢 Razão Social da Empresa"
                  value={signupData.razaoSocial}
                  onChange={handleSignupChange}
                  required
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
                <input
                  type="text"
                  name="nomeFantasia"
                  placeholder="✨ Nome Fantasia"
                  value={signupData.nomeFantasia}
                  onChange={handleSignupChange}
                  required
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
                <input
                  type="text"
                  name="cnpj"
                  placeholder="🏛️ CNPJ (00.000.000/0000-00)"
                  value={signupData.cnpj}
                  onChange={handleSignupChange}
                  required
                  maxLength="18"
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
                <input
                  type="text"
                  name="inscricaoEstadual"
                  placeholder="📋 Inscrição Estadual"
                  value={signupData.inscricaoEstadual}
                  onChange={handleSignupChange}
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
                <input
                  type="text"
                  name="responsavelLegal"
                  placeholder="👤 Nome do Responsável Legal"
                  value={signupData.responsavelLegal}
                  onChange={handleSignupChange}
                  required
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
                <input
                  type="email"
                  name="email"
                  placeholder="📧 E-mail Corporativo"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  required
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
                <input
                  type="text"
                  name="phone"
                  placeholder="📱 Telefone ((00) 00000-0000)"
                  value={signupData.phone}
                  onChange={handleSignupChange}
                  required
                  maxLength="14"
                  style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
                />
              </>
            )}
            
            <input
              type="password"
              name="password"
              placeholder="🔐 Crie uma Senha (mín. 6 caracteres)"
              value={signupData.password}
              onChange={handleSignupChange}
              required
              style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
            />
            <input
              type="password"
              name="confirmPassword"
              placeholder="🔐 Confirme a Senha"
              value={signupData.confirmPassword}
              onChange={handleSignupChange}
              required
              style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
            />
            
            {/* Seção de Gestão de Equipe */}
            <div style={{
              background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
              padding: spacing.md,
              borderRadius,
              border: '2px solid #dee2e6',
              marginTop: spacing.md,
              marginBottom: spacing.md
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '15px'
              }}>
                <input
                  type="checkbox"
                  id="isTeamLeader"
                  name="isTeamLeader"
                  checked={signupData.isTeamLeader}
                  onChange={handleSignupChange}
                  style={{
                    width: '20px',
                    height: '20px',
                    cursor: 'pointer',
                    accentColor: selectedUserType === 'corretor' ? '#0099FF' : colors.warning
                  }}
                />
                <label htmlFor="isTeamLeader" style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#495057',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span style={{ fontSize: '24px' }}>👥</span>
                  Sou Líder/Gerente de Equipe
                </label>
              </div>
              
              {signupData.isTeamLeader && (
                <div style={{ marginTop: '15px' }}>
                  <input
                    type="text"
                    name="teamName"
                    placeholder="📋 Nome da Equipe (ex: Equipe Vendas SP)"
                    value={signupData.teamName}
                    onChange={handleSignupChange}
                    required={signupData.isTeamLeader}
                    style={{
                      ...inputStyle,
                      border: '2px solid #0099FF',
                      background: colors.surface
                    }}
                  />
                  <p style={{
                    fontSize: '13px',
                    color: '#6c757d',
                    marginTop: '10px',
                    lineHeight: '1.5'
                  }}>
                    ✨ <strong>Como líder, você poderá:</strong><br/>
                    • Acompanhar agendas de todos os membros<br/>
                    • Criar e gerenciar eventos da equipe<br/>
                    • Visualizar resultados e métricas<br/>
                    • Adicionar/remover membros da equipe
                  </p>
                </div>
              )}
            </div>
            
            <button
              type="submit"
              style={{
                ...buttonStyle,
                background: selectedUserType === 'corretor' 
                  ? 'linear-gradient(135deg, #00D9FF 0%, #0099FF 100%)'
                  : 'linear-gradient(135deg, colors.warning 0%, colors.warning 100%)',
                boxShadow: selectedUserType === 'corretor'
                  ? '0 8px 20px rgba(0,153,255,0.3)'
                  : '0 8px 20px rgba(243,156,18,0.3)',
              }}
            >
              PRÓXIMO PASSO →
            </button>
          </form>

          <button
            onClick={() => setMode('login')}
            style={{
              background: 'none',
              border: '2px solid #f0f0f0',
              color: colors.textSecondary,
              cursor: 'pointer',
              padding: '12px',
              marginTop: '10px',
              borderRadius,
              fontSize: '14px',
              width: '100%',
              fontWeight: 'bold',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = '#0099FF';
              e.target.style.color = '#0099FF';
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = '#f0f0f0';
              e.target.style.color = colors.textSecondary;
            }}
          >
            ← Voltar ao Login
          </button>
        </div>
      </div>
    );
  }

  // SIGNUP MODE - STEP 2: ADDRESS DATA
  if (mode === 'signup' && signupStep === 2) {
    return (
      <div style={containerStyle}>
        {/* Decorative elements */}
        <div style={{ ...decorativeCircle, width: '400px', height: '400px', top: '-100px', left: '-100px', background: '#00D9FF' }}></div>
        <div style={{ ...decorativeCircle, width: '300px', height: '300px', bottom: '-50px', right: '-50px', background: '#FF6B9D' }}></div>
        
        <div style={{
          background: colors.surface,
          padding: '40px',
          borderRadius: '20px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          width: '100%',
          maxWidth: '450px',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
          zIndex: 10,
        }}>
          <h1 style={{ textAlign: 'center', color: '#1a1a2e', marginBottom: '5px', fontSize: '24px', fontWeight: 'bold' }}>
            📍 Localização
          </h1>
          <p style={{ textAlign: 'center', color: colors.textSecondary, marginBottom: '25px', fontSize: '13px' }}>
            Passo 2 de 3: Endereço
          </p>

          {/* Progress bar */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '25px' }}>
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                style={{
                  flex: 1,
                  height: '5px',
                  background: step <= signupStep ? 'linear-gradient(90deg, #00D9FF 0%, #0099FF 100%)' : '#f0f0f0',
                  borderRadius: '3px',
                  transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>

          <form onSubmit={handleSignupStep2} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                name="zipCode"
                placeholder="📮 CEP (00000-000)"
                value={addressData.zipCode}
                onChange={handleAddressChange}
                maxLength="9"
                disabled={loadingCep}
                style={{ 
                  ...inputStyle, 
                  border: loadingCep ? `2px solid ${colors.warning}` : '2px solid #f0f0f0', 
                  background: loadingCep ? '#fff5e6' : '#fafafa'
                }}
              />
              {loadingCep && (
                <div style={{ fontSize: '11px', color: colors.warning, marginTop: '4px' }}>
                  🔍 Buscando endereço...
                </div>
              )}
              <div style={{ fontSize: '11px', color: colors.textSecondary, marginTop: '4px', marginBottom: '10px' }}>
                ℹ️ Digite o CEP para preencher automaticamente
              </div>
            </div>
            <input
              type="text"
              name="address"
              placeholder="🏘️ Rua, Avenida, etc"
              value={addressData.address}
              onChange={handleAddressChange}
              style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
            />
            <input
              type="text"
              name="numero"
              placeholder="🔢 Número"
              value={addressData.numero}
              onChange={handleAddressChange}
              style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
            />
            <input
              type="text"
              name="city"
              placeholder="🌆 Cidade"
              value={addressData.city}
              onChange={handleAddressChange}
              style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
            />
            <input
              type="text"
              name="state"
              placeholder="🗺️ Estado (SP)"
              value={addressData.state}
              onChange={handleAddressChange}
              maxLength="2"
              style={{ ...inputStyle, border: '2px solid #f0f0f0', background: '#fafafa' }}
            />
            <div style={{ marginBottom: spacing.md }}></div>
            <button
              type="submit"
              style={{
                ...buttonStyle,
                background: 'linear-gradient(135deg, #00D9FF 0%, #0099FF 100%)',
                boxShadow: '0 8px 20px rgba(0,153,255,0.3)',
              }}
            >
              PRÓXIMO PASSO →
            </button>
          </form>

          <button
            onClick={() => setSignupStep(1)}
            style={{
              background: 'none',
              border: '2px solid #f0f0f0',
              color: colors.textSecondary,
              cursor: 'pointer',
              padding: '12px',
              marginTop: '10px',
              borderRadius,
              fontSize: '14px',
              width: '100%',
              fontWeight: 'bold',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = '#0099FF';
              e.target.style.color = '#0099FF';
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = '#f0f0f0';
              e.target.style.color = colors.textSecondary;
            }}
          >
            ← VOLTAR
          </button>
        </div>
      </div>
    );
  }

  // SIGNUP MODE - STEP 3: PLAN SELECTION
  if (mode === 'signup' && signupStep === 3) {
    return (
      <div style={containerStyle}>
        {/* Decorative elements */}
        <div style={{ ...decorativeCircle, width: '400px', height: '400px', top: '-100px', left: '-100px', background: '#00D9FF' }}></div>
        <div style={{ ...decorativeCircle, width: '300px', height: '300px', bottom: '-50px', right: '-50px', background: '#FF6B9D' }}></div>
        
        <div style={{
          background: colors.surface,
          padding: '40px',
          borderRadius: '20px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          width: '100%',
          maxWidth: '1100px',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
          zIndex: 10,
        }}>
          <h1 style={{ textAlign: 'center', color: '#1a1a2e', marginBottom: '5px', fontSize: '24px', fontWeight: 'bold' }}>
            💎 Escolha seu Plano
          </h1>
          <p style={{ textAlign: 'center', color: colors.textSecondary, marginBottom: '30px', fontSize: '13px' }}>
            Passo 3 de 3: Selecione o plano ideal para seu negócio
          </p>

          {/* Progress bar */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '30px' }}>
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                style={{
                  flex: 1,
                  height: '5px',
                  background: step <= signupStep ? 'linear-gradient(90deg, #00D9FF 0%, #0099FF 100%)' : '#f0f0f0',
                  borderRadius: '3px',
                  transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>

          {/* Plans grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px', marginBottom: '30px' }}>
            {plans.map((plan) => (
              <div
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                style={{
                  border: selectedPlan === plan.id ? `3px solid ${plan.color}` : '2px solid #f0f0f0',
                  borderRadius: '16px',
                  padding: spacing.lg,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  background: selectedPlan === plan.id ? `linear-gradient(135deg, ${plan.color}15 0%, ${plan.color}08 100%)` : colors.surface,
                  position: 'relative',
                  transform: selectedPlan === plan.id ? 'translateY(-8px)' : 'translateY(0)',
                  boxShadow: selectedPlan === plan.id ? `0 15px 40px ${plan.color}30` : '0 5px 15px rgba(0,0,0,0.08)',
                }}
                onMouseEnter={(e) => {
                  if (selectedPlan !== plan.id) {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.12)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedPlan !== plan.id) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 5px 15px rgba(0,0,0,0.08)';
                  }
                }}
              >
                {plan.recommended && (
                  <div style={{
                    position: 'absolute',
                    top: '-12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: `linear-gradient(135deg, ${plan.color} 0%, ${plan.color}dd 100%)`,
                    color: colors.surface,
                    padding: '6px 16px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    boxShadow: `0 4px 15px ${plan.color}40`,
                  }}>
                    🌟 RECOMENDADO
                  </div>
                )}

                <h3 style={{ color: plan.color, marginBottom: '8px', fontSize: '22px', fontWeight: 'bold' }}>
                  {plan.name}
                </h3>

                <div style={{ marginBottom: spacing.md }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                    <span style={{ fontSize: '36px', fontWeight: 'bold', color: '#000' }}>
                      {plan.price.replace('R$ ', '')}
                    </span>
                    <span style={{ color: colors.textTertiary, fontSize: '13px' }}>
                      {plan.period}
                    </span>
                  </div>
                </div>

                <div style={{
                  height: '2px',
                  background: `linear-gradient(90deg, ${plan.color}30 0%, transparent 100%)`,
                  marginBottom: spacing.md,
                }}></div>

                <ul style={{ listStyle: 'none', padding: 0, marginBottom: spacing.md }}>
                  {plan.features.map((feature, idx) => (
                    <li key={idx} style={{ 
                      padding: '10px 0', 
                      fontSize: '13px', 
                      color: '#555',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}>
                      <span style={{ color: plan.color, fontWeight: 'bold' }}>✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setSelectedPlan(plan.id)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: selectedPlan === plan.id ? `linear-gradient(135deg, ${plan.color} 0%, ${plan.color}dd 100%)` : colors.background,
                    color: selectedPlan === plan.id ? colors.surface : colors.textSecondary,
                    border: 'none',
                    borderRadius,
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '13px',
                    transition: 'all 0.3s ease',
                    boxShadow: selectedPlan === plan.id ? `0 8px 20px ${plan.color}40` : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (selectedPlan !== plan.id) {
                      e.target.style.background = '#f0f0f0';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedPlan !== plan.id) {
                      e.target.style.background = colors.background;
                    }
                  }}
                >
                  {selectedPlan === plan.id ? '✓ SELECIONADO' : 'SELECIONAR'}
                </button>
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
            <button
              onClick={() => setSignupStep(2)}
              style={{
                background: colors.surface,
                border: '2px solid #f0f0f0',
                color: colors.textSecondary,
                cursor: 'pointer',
                padding: '14px',
                borderRadius,
                fontSize: '14px',
                fontWeight: 'bold',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#0099FF';
                e.target.style.color = '#0099FF';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = '#f0f0f0';
                e.target.style.color = colors.textSecondary;
              }}
            >
              ← VOLTAR
            </button>
            <button
              onClick={handleSignupStep3}
              disabled={loading || !selectedPlan}
              style={{
                ...buttonStyle,
                background: !selectedPlan ? 'linear-gradient(135deg, #ccc 0%, #bbb 100%)' : 'linear-gradient(135deg, #00D9FF 0%, #0099FF 100%)',
                boxShadow: !selectedPlan ? 'none' : '0 8px 20px rgba(0,153,255,0.3)',
                cursor: !selectedPlan ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? '⏳ CRIANDO CONTA...' : '✓ FINALIZAR CADASTRO'}
            </button>
          </div>
        </div>
      </div>
    );
  }
};

// Estilos das animações
const styles = `
  @keyframes float-slow {
    0%, 100% {
      transform: translateY(0) translateX(0) rotate(0deg);
    }
    25% {
      transform: translateY(-30px) translateX(20px) rotate(5deg);
    }
    50% {
      transform: translateY(-60px) translateX(0) rotate(0deg);
    }
    75% {
      transform: translateY(-30px) translateX(-20px) rotate(-5deg);
    }
  }

  @keyframes float-slow-reverse {
    0%, 100% {
      transform: translateY(0) translateX(0) rotate(180deg);
    }
    25% {
      transform: translateY(30px) translateX(-20px) rotate(185deg);
    }
    50% {
      transform: translateY(60px) translateX(0) rotate(180deg);
    }
    75% {
      transform: translateY(30px) translateX(20px) rotate(175deg);
    }
  }
`;

// Adicionar estilos ao documento
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

export default LoginScreen;