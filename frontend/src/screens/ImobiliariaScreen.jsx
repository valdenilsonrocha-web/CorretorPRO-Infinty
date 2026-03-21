import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiBaseUrl } from '../config/api.config';
import { colors, borderRadius } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';
import OperationalMainNav from '../components/OperationalMainNav';
import MobileBottomNav from '../components/layout/MobileBottomNav';
import { useAuth } from '../context/AuthContext.jsx';

const QUICK_ACTIONS = [
  { label: '+ Novo Imóvel', path: '/properties', primary: true },
  { label: 'Gerenciar Leads', path: '/clients' },
  { label: 'Pipeline de Vendas', path: '/pipeline' },
  { label: 'Minha Equipe', path: '/team' },
  { label: 'Analytics', path: '/analytics' },
  { label: 'Nova Campanha', path: '/campanhas/novo' },
  { label: 'Documentos', path: '/documents' },
];

const StatCard = ({ label, value, color, loading }) => (
  <div style={{
    background: '#fff',
    borderRadius,
    padding: '18px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
    borderLeft: `4px solid ${color}`,
  }}>
    <div style={{ fontSize: '26px', fontWeight: 800, color }}>{loading ? '…' : (value ?? '-')}</div>
    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>{label}</div>
  </div>
);

const ImobiliariaScreen = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [stats, setStats] = useState(null);
  const [properties, setProperties] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  const userName = user?.name || localStorage.getItem('userName') || 'Imobiliária';

  const getAuthToken = () => {
    const t = localStorage.getItem('token');
    if (!t) return import.meta?.env?.MODE !== 'production' ? 'mockToken' : '';
    if (import.meta?.env?.MODE !== 'production' && t.startsWith('google_token_')) return 'mockToken';
    return t;
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const tok = getAuthToken();
        const headers = tok ? { Authorization: `Bearer ${tok}` } : {};

        const [statsRes, propsRes, teamRes] = await Promise.allSettled([
          fetch(`${getApiBaseUrl()}/api/dashboard/stats-simplified?period=month`, { headers }),
          fetch(`${getApiBaseUrl()}/api/properties?limit=6`, { headers }),
          fetch(`${getApiBaseUrl()}/api/team/my-team`, { headers }),
        ]);

        if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
          setStats(await statsRes.value.json());
        }
        if (propsRes.status === 'fulfilled' && propsRes.value.ok) {
          const d = await propsRes.value.json();
          setProperties((Array.isArray(d) ? d : (d.properties || d.data || [])).slice(0, 6));
        }
        if (teamRes.status === 'fulfilled' && teamRes.value.ok) {
          const d = await teamRes.value.json();
          setTeam((d.members || []).slice(0, 5));
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #0f2744 0%, #1a4d8f 100%)',
        color: '#fff',
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div>
          <div style={{ fontSize: '18px', fontWeight: 800 }}>Painel da Imobiliária</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginTop: '2px' }}>
            Olá, {userName}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            onClick={() => navigate('/settings')}
            style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
            title="Configurações"
          >
            <MonoIcon name="settings" size={20} />
          </button>
          <button
            onClick={logout}
            style={{
              background: 'rgba(255,255,255,0.15)',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              padding: '6px 14px',
              borderRadius,
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            Sair
          </button>
        </div>
      </div>

      <div style={{ padding: '16px 24px', maxWidth: '1200px', margin: '0 auto' }}>
        <OperationalMainNav active="inicio" />

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '14px',
          marginBottom: '24px',
        }}>
          <StatCard label="Imóveis no Portfólio" value={stats?.totalProperties} color="#0A60FF" loading={loading} />
          <StatCard label="Leads este mês" value={stats?.newClientsThisMonth} color="#10b981" loading={loading} />
          <StatCard label="Propostas abertas" value={stats?.proposalsThisMonth} color="#f59e0b" loading={loading} />
          <StatCard label="Fechamentos" value={stats?.closedProposalsThisMonth} color="#8b5cf6" loading={loading} />
        </div>

        {/* Quick actions */}
        <div style={{
          background: '#fff',
          borderRadius,
          padding: '20px',
          marginBottom: '20px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        }}>
          <h3 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f2744' }}>
            Ações Rápidas
          </h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.label}
                onClick={() => navigate(action.path)}
                style={{
                  padding: '8px 16px',
                  borderRadius,
                  border: action.primary ? 'none' : '1px solid #dbe3ef',
                  background: action.primary ? colors.primary : '#f8fafc',
                  color: action.primary ? '#fff' : '#0f2744',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>

        {/* Portfolio + Team */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
          {/* Portfolio */}
          <div style={{ background: '#fff', borderRadius, padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f2744' }}>Portfólio de Imóveis</h3>
              <button
                onClick={() => navigate('/properties')}
                style={{ background: 'none', border: 'none', color: colors.primary, cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
              >
                Ver todos
              </button>
            </div>
            {loading ? (
              <div style={{ color: '#94a3b8', fontSize: '13px' }}>Carregando...</div>
            ) : properties.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: '#94a3b8' }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>🏢</div>
                <div style={{ fontSize: '13px' }}>Nenhum imóvel cadastrado.</div>
                <button
                  onClick={() => navigate('/properties')}
                  style={{ marginTop: '10px', padding: '6px 14px', background: colors.primary, color: '#fff', border: 'none', borderRadius, fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}
                >
                  Adicionar imóvel
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {properties.map((p) => (
                  <div
                    key={p._id}
                    onClick={() => navigate(`/property/${p._id}`)}
                    style={{ padding: '10px', borderRadius: '8px', background: '#f8fafc', cursor: 'pointer', border: '1px solid #e5e7eb' }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f2744', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.title || p.address || 'Imóvel'}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>
                      {p.city || ''}
                      {p.city && p.status ? ' · ' : ''}
                      <span style={{ color: (p.status === 'disponível' || p.status === 'available') ? '#10b981' : '#64748b' }}>
                        {p.status || 'disponível'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Team */}
          <div style={{ background: '#fff', borderRadius, padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f2744' }}>Corretores</h3>
              <button
                onClick={() => navigate('/team')}
                style={{ background: 'none', border: 'none', color: colors.primary, cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
              >
                Gerenciar
              </button>
            </div>
            {loading ? (
              <div style={{ color: '#94a3b8', fontSize: '13px' }}>Carregando...</div>
            ) : team.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: '#94a3b8' }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>👥</div>
                <div style={{ fontSize: '13px' }}>Nenhum corretor na equipe.</div>
                <button
                  onClick={() => navigate('/team')}
                  style={{ marginTop: '10px', padding: '6px 14px', background: colors.primary, color: '#fff', border: 'none', borderRadius, fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}
                >
                  Adicionar
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {team.map((m) => {
                  const name = m.userId?.name || m.name || 'Corretor';
                  const role = m.role || 'Corretor';
                  return (
                    <div
                      key={m._id || m.userId}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #e5e7eb' }}
                    >
                      <div style={{
                        width: '28px', height: '28px', borderRadius: '50%',
                        background: colors.primary, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', color: '#fff', fontSize: '12px', fontWeight: 700, flexShrink: 0,
                      }}>
                        {name[0].toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f2744', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{role}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <MobileBottomNav active="inicio" />
    </div>
  );
};

export default ImobiliariaScreen;
