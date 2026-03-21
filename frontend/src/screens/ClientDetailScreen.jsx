import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import LeadScoreBadge from '../components/LeadScoreBadge';
import CopilotActions from '../components/CopilotActions';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const ClientDetailScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Simulação de dados
  const client = { 
    id, 
    name: 'Joana Silva', 
    email: 'joana@email.com', 
    phone: '(11) 99999-9999', 
    leadScore: 92, 
    status: 'Proposta' 
  };

  return (
    <div style={{ minHeight: '100vh', background: colors.background }}>
      {/* Header */}
      <header style={{ background: colors.primary, color: colors.surface, padding: spacing.md, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => navigate('/clients')} style={{ background: 'none', border: 'none', color: colors.surface, fontSize: '18px', cursor: 'pointer' }}>← Voltar</button>
          <h1 style={{ margin: 0, flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <MonoIcon name="user" size={18} />
            Detalhes do Cliente
          </h1>
          <button onClick={() => window.location.href = '/login'} style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', color: colors.surface, border: `1px solid ${colors.surface}`, borderRadius, cursor: 'pointer' }}>Sair</button>
        </div>
      </header>

      <main style={{ maxWidth: '1000px', margin: '0 auto', padding: `${spacing.lg} 20px` }}>
        <div style={{ background: colors.surface, borderRadius, padding: spacing.lg, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', paddingBottom: '20px', borderBottom: `1px solid ${colors.border}` }}>
            <div>
              <h1 style={{ margin: 0, color: colors.textMain }}>{client.name}</h1>
              <p style={{ color: colors.textSecondary, margin: '8px 0', fontSize: '14px' }}>
                Email: {client.email} • Telefone: {client.phone}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <LeadScoreBadge score={client.leadScore} />
              <div style={{ marginTop: '10px', fontSize: '14px', color: colors.textSecondary, fontWeight: 'bold' }}>Status: {client.status}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
            {/* Coluna Principal: Histórico e Ações */}
            <div>
              <h3 style={{ color: colors.primary, marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img src="/IA.png" alt="IA" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
                Copiloto de Vendas
              </h3>
              <CopilotActions clientId={client.id} />
              
              <h3 style={{ marginTop: '30px', color: colors.primary, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="clipboard" size={16} />
                Histórico
              </h3>
              <div style={{ background: '#f9f9f9', border: `1px solid ${colors.border}`, padding: '15px', borderRadius }}>
                <p style={{ margin: '8px 0' }}>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <MonoIcon name="clock" size={12} />
                    Hoje:
                  </strong> Visualizou a proposta do Apto 101.
                </p>
                <p style={{ margin: '8px 0' }}>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <MonoIcon name="clock" size={12} />
                    Ontem:
                  </strong> E-mail de follow-up enviado.
                </p>
              </div>
            </div>

            {/* Coluna Lateral: Preferências */}
            <div style={{ background: '#e3f2fd', padding: spacing.md, borderRadius, height: 'fit-content', border: `2px solid ${colors.primary}` }}>
              <h4 style={{ margin: '0 0 15px 0', color: colors.primary, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="target" size={14} />
                Preferências
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                <li style={{ padding: '8px 0', borderBottom: '1px solid rgba(0,82,204,0.2)' }}>Apto 3 Quartos</li>
                <li style={{ padding: '8px 0', borderBottom: '1px solid rgba(0,82,204,0.2)' }}>Zona Sul</li>
                <li style={{ padding: '8px 0' }}>Até R$ 1.5M</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ClientDetailScreen;
