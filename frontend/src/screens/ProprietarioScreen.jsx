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
  { label: 'Ver Leads', path: '/clients' },
  { label: 'Meus Anúncios', path: '/anuncios' },
  { label: 'Minha Agenda', path: '/meu-dia' },
  { label: 'Simulador', path: '/financing' },
  { label: 'Nova Campanha', path: '/campanhas/novo' },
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

const ProprietarioScreen = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [stats, setStats] = useState(null);
  const [properties, setProperties] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const userName = user?.name || localStorage.getItem('userName') || 'Proprietário';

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

        const [statsRes, propsRes, leadsRes] = await Promise.allSettled([
          fetch(`${getApiBaseUrl()}/api/dashboard/stats-simplified?period=month`, { headers }),
          fetch(`${getApiBaseUrl()}/api/properties?limit=5`, { headers }),
          fetch(`${getApiBaseUrl()}/api/clients?limit=5`, { headers }),
        ]);

        if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
          setStats(await statsRes.value.json());
        }
        if (propsRes.status === 'fulfilled' && propsRes.value.ok) {
          const d = await propsRes.value.json();
          setProperties((Array.isArray(d) ? d : (d.properties || d.data || [])).slice(0, 5));
        }
        if (leadsRes.status === 'fulfilled' && leadsRes.value.ok) {
          const d = await leadsRes.value.json();
          setLeads((Array.isArray(d) ? d : (d.clients || d.data || [])).slice(0, 5));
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
          <div style={{ fontSize: '18px', fontWeight: 800 }}>Olá, {userName} 👋</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginTop: '2px' }}>
            Painel do Proprietário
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

      <div style={{ padding: '16px 24px', maxWidth: '1024px', margin: '0 auto' }}>
        <OperationalMainNav active="inicio" />

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '14px',
          marginBottom: '24px',
        }}>
          <StatCard label="Meus Imóveis" value={stats?.totalProperties} color="#0A60FF" loading={loading} />
          <StatCard label="Leads este mês" value={stats?.newClientsThisMonth} color="#10b981" loading={loading} />
          <StatCard label="Visitas agendadas" value={stats?.visitsScheduled} color="#f59e0b" loading={loading} />
          <StatCard label="Propostas recebidas" value={stats?.proposalsThisMonth} color="#8b5cf6" loading={loading} />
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

        {/* My Properties + Recent Leads */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {/* My Properties */}
          <div style={{ background: '#fff', borderRadius, padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f2744' }}>Meus Imóveis</h3>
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
              <div style={{ textAlign: 'center', color: '#94a3b8', padding: '24px 0' }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>🏠</div>
                <div style={{ fontSize: '13px' }}>Nenhum imóvel cadastrado ainda.</div>
                <button
                  onClick={() => navigate('/properties')}
                  style={{ marginTop: '10px', padding: '6px 14px', background: colors.primary, color: '#fff', border: 'none', borderRadius, fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}
                >
                  Adicionar imóvel
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {properties.map((p) => (
                  <div
                    key={p._id}
                    onClick={() => navigate(`/property/${p._id}`)}
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: '8px', background: '#f8fafc', cursor: 'pointer', border: '1px solid #e5e7eb' }}
                  >
                    <MonoIcon name="home" size={15} color={colors.primary} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f2744', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.title || p.address || 'Imóvel'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{p.status || 'disponível'}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Leads */}
          <div style={{ background: '#fff', borderRadius, padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f2744' }}>Leads Recentes</h3>
              <button
                onClick={() => navigate('/clients')}
                style={{ background: 'none', border: 'none', color: colors.primary, cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
              >
                Ver todos
              </button>
            </div>
            {loading ? (
              <div style={{ color: '#94a3b8', fontSize: '13px' }}>Carregando...</div>
            ) : leads.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#94a3b8', padding: '24px 0' }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>👤</div>
                <div style={{ fontSize: '13px' }}>Nenhum lead recebido ainda.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {leads.map((l) => (
                  <div
                    key={l._id}
                    onClick={() => navigate(`/clients/${l._id}`)}
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: '8px', background: '#f8fafc', cursor: 'pointer', border: '1px solid #e5e7eb' }}
                  >
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '50%',
                      background: colors.primary, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: '#fff', fontSize: '12px', fontWeight: 700, flexShrink: 0,
                    }}>
                      {(l.name || 'L')[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f2744', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {l.name || 'Lead'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{l.email || l.phone || '—'}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <MobileBottomNav active="inicio" />
    </div>
  );
};

export default ProprietarioScreen;
