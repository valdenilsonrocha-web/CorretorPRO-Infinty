import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiBaseUrl } from '../config/api.config';
import { useAuth } from '../context/AuthContext.jsx';

const parseJsonSafely = async (response) => {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(response.ok ? 'Resposta inválida do servidor' : text.slice(0, 120));
  }
};

const TIPOS = [
  {
    id: 'construtora_incorporadora',
    label: 'Construtora / Incorporadora',
    desc: 'Venda direta de empreendimentos e unidades na planta.',
    icon: '🏗️'
  },
  {
    id: 'imobiliaria',
    label: 'Imobiliária',
    desc: 'Captação e venda de imóveis de terceiros, gestão de equipe.',
    icon: '🏢'
  },
  {
    id: 'proprietario',
    label: 'Proprietário',
    desc: 'Anuncie seu próprio imóvel e gerencie contatos diretos.',
    icon: '🏠'
  },
  {
    id: 'corretor_autonomo',
    label: 'Corretor Autônomo',
    desc: 'Corretor independente sem vínculo a imobiliária.',
    icon: '🤝'
  },
  {
    id: 'outro',
    label: 'Outro',
    desc: 'Outro perfil de anunciante.',
    icon: '📋'
  }
];

const toUserTypeFromAnuncianteTipo = (tipo) => {
  const normalizedTipo = String(tipo || '').trim().toLowerCase();

  if (normalizedTipo === 'corretor_autonomo') {
    return 'broker';
  }

  if (normalizedTipo === 'proprietario' || normalizedTipo === 'outro') {
    return 'advertiser_individual';
  }

  return 'builder';
};

const AnuncianteTipoScreen = () => {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConfirm = async () => {
    if (!selected) return;
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const baseUrl = getApiBaseUrl();

      const res = await fetch(`${baseUrl}/api/user/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ tipoAnunciante: selected })
      });

      const data = await parseJsonSafely(res);

      if (!res.ok) {
        throw new Error(data.error || 'Erro ao salvar tipo de anunciante');
      }

      // Persist tipoAnunciante in localStorage for quick client-side access
      localStorage.setItem('tipoAnunciante', selected);

      const nextUserType = toUserTypeFromAnuncianteTipo(selected);
      localStorage.setItem('userType', nextUserType);

      // Update AuthContext user object so the rest of the app sees it immediately
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      const updatedUser = { ...storedUser, tipoAnunciante: selected, userType: nextUserType };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      if (token) login(updatedUser, token);

      if (nextUserType === 'broker') {
        navigate('/dashboard');
      } else if (selected === 'imobiliaria') {
        navigate('/imobiliaria');
      } else if (nextUserType === 'advertiser_individual') {
        navigate('/proprietario');
      } else {
        navigate('/anunciante'); // construtora_incorporadora
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Qual é o seu perfil de anunciante?</h1>
        <p style={styles.subtitle}>
          Escolha o perfil que melhor descreve como você usa a plataforma.
          Isso vai personalizar os módulos disponíveis para você.
        </p>

        <div style={styles.grid}>
          {TIPOS.map((tipo) => (
            <button
              key={tipo.id}
              style={{
                ...styles.tipoCard,
                ...(selected === tipo.id ? styles.tipoCardSelected : {})
              }}
              onClick={() => setSelected(tipo.id)}
            >
              <span style={styles.icon}>{tipo.icon}</span>
              <span style={styles.tipoLabel}>{tipo.label}</span>
              <span style={styles.tipoDesc}>{tipo.desc}</span>
            </button>
          ))}
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button
          style={{
            ...styles.btn,
            ...(!selected || loading ? styles.btnDisabled : {})
          }}
          disabled={!selected || loading}
          onClick={handleConfirm}
        >
          {loading ? 'Salvando...' : 'Continuar'}
        </button>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    padding: '24px'
  },
  card: {
    background: '#1e293b',
    borderRadius: '16px',
    padding: '40px',
    maxWidth: '640px',
    width: '100%',
    boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
  },
  title: {
    color: '#f1f5f9',
    fontSize: '24px',
    fontWeight: 700,
    marginBottom: '8px',
    textAlign: 'center'
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: '14px',
    textAlign: 'center',
    marginBottom: '32px',
    lineHeight: '1.6'
  },
  grid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '28px'
  },
  tipoCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    background: '#0f172a',
    border: '2px solid #334155',
    borderRadius: '12px',
    padding: '16px 20px',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'border-color 0.2s, background 0.2s',
    flexWrap: 'wrap'
  },
  tipoCardSelected: {
    borderColor: '#3b82f6',
    background: '#1e3a5f'
  },
  icon: {
    fontSize: '28px',
    flexShrink: 0,
    lineHeight: '1'
  },
  tipoLabel: {
    color: '#f1f5f9',
    fontWeight: 600,
    fontSize: '15px',
    display: 'block',
    flexBasis: '100%',
    flexGrow: 1
  },
  tipoDesc: {
    color: '#94a3b8',
    fontSize: '13px',
    lineHeight: '1.5'
  },
  error: {
    color: '#f87171',
    fontSize: '13px',
    marginBottom: '16px',
    textAlign: 'center'
  },
  btn: {
    width: '100%',
    padding: '14px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
    color: '#fff',
    fontWeight: 700,
    fontSize: '15px',
    border: 'none',
    cursor: 'pointer',
    transition: 'opacity 0.2s'
  },
  btnDisabled: {
    opacity: 0.45,
    cursor: 'not-allowed'
  }
};

export default AnuncianteTipoScreen;
