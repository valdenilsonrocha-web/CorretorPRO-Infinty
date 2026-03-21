import React from 'react';
import { useNavigate } from 'react-router-dom';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const PlanCard = ({ title, price, features, recommended }) => (
  <div style={{ 
    background: colors.surface, 
    padding: spacing.lg, 
    borderRadius, 
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textAlign: 'center',
    position: 'relative',
    border: recommended ? `3px solid ${colors.primary}` : `1px solid ${colors.border}`,
    transform: recommended ? 'scale(1.05)' : 'scale(1)',
    transition: 'all 0.2s'
  }}>
    {recommended && (
      <div style={{ 
        background: colors.primary, 
        color: colors.surface, 
        padding: '6px 16px', 
        borderRadius: '20px', 
        fontSize: '12px',
        fontWeight: 'bold',
        position: 'absolute',
        top: '-12px',
        left: '50%',
        transform: 'translateX(-50%)'
      }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <MonoIcon name="star" size={12} />
          MAIS POPULAR
        </span>
      </div>
    )}
    <h3 style={{ margin: `${spacing.md} 0 10px 0`, fontSize: '20px', color: colors.textMain }}>{title}</h3>
    <div style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '5px', color: colors.primary }}>
      R$ {price}
    </div>
    <div style={{ fontSize: '14px', color: colors.textTertiary, marginBottom: spacing.md }}>{price === '0,00' ? 'GRATUITO' : '/mês'}</div>
    <ul style={{ listStyle: 'none', padding: 0, marginBottom: spacing.md, textAlign: 'left', color: colors.textSecondary }}>
      {features.map((f, i) => (
        <li key={i} style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MonoIcon name="check" size={12} />
          {f}
        </li>
      ))}
    </ul>
    <button style={{ 
      width: '100%', 
      padding: '12px', 
      background: recommended ? colors.primary : '#f0f0f0',
      color: recommended ? colors.surface : colors.textMain,
      border: 'none',
      borderRadius,
      cursor: 'pointer',
      fontWeight: 'bold',
      fontSize: '14px'
    }}>
      Escolher Plano
    </button>
  </div>
);

const SubscriptionScreen = () => {
  const navigate = useNavigate();
  const basePrice = 49.9;
  const proPrice = "0,00"; // Plano Básico GRATUITO
  const infinityPrice = (basePrice * 2).toFixed(2);
  const teamPrice = (basePrice * 5).toFixed(2);
  const construtoraPrice = (basePrice * 12).toFixed(2);
  const enterprisePrice = "Sob consulta"; // Enterprise customizado

  return (
    <div style={{ minHeight: '100vh', background: colors.background }}>
      {/* Header */}
      <header style={{ background: colors.primary, color: colors.surface, padding: spacing.md, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: colors.surface, fontSize: '18px', cursor: 'pointer' }}>← Voltar</button>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <span style={{
              width: '32px',
              height: '32px',
              borderRadius,
              background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: colors.surface,
              fontSize: '18px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
            }}>
              <MonoIcon name="card" size={16} />
            </span>
            <h1 style={{ margin: 0 }}>Planos</h1>
          </div>
          <button onClick={() => window.location.href = '/login'} style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', color: colors.surface, border: `1px solid ${colors.surface}`, borderRadius, cursor: 'pointer' }}>Sair</button>
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h2 style={{ fontSize: '28px', color: colors.textMain, margin: '0 0 10px 0' }}>Escolha o plano ideal para sua carreira</h2>
          <p style={{ fontSize: '16px', color: colors.textSecondary, margin: 0 }}>Teste gratuitamente por 15 dias. Cancele a qualquer momento.</p>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', maxWidth: '1200px' }}>
          <PlanCard 
            title="Básico" 
            price={proPrice} 
            features={['Gestão de Clientes', 'CRM Completo', 'IA Preditiva Básica', '50 Imóveis', 'GRATUITO']} 
          />
          <PlanCard 
            title="Infinity" 
            price={infinityPrice} 
            recommended={true}
            features={['Tudo do Básico', 'IA Generativa (Copiloto)', 'Lição do Dia', 'Imóveis Ilimitados', 'Lead Scoring Avançado', 'Apenas você']} 
          />
          <PlanCard 
            title="Equipe" 
            price={teamPrice} 
            features={['Até 20 Corretores', 'Painel de Gestão', 'Relatórios de Equipe', 'Distribuição de Leads']} 
          />
          <PlanCard 
            title="Construtora" 
            price={construtoraPrice} 
            features={[
              'Até 15 Corretores',
              'Painel Executivo + BI',
              'Integração ERP/CRM via API',
              'Relatórios avançados e SLA dedicado'
            ]} 
          />
          <PlanCard 
            title="Enterprise" 
            price={enterprisePrice}
            recommended={false}
            features={[
              'Acima de 100 Funcionários',
              'Múltiplas Filiais/Regiões',
              'Infraestrutura Dedicada',
              'API + Webhooks Ilimitados',
              'Integrações Customizadas',
              'Suporte 24/7 + Gerente Dedicado'
            ]} 
          />
        </div>
      </main>
    </div>
  );
};

export default SubscriptionScreen;
