import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import { TrendingUp, BarChart2, Target, CreditCard, MapPin, Trophy, Info, DollarSign } from 'lucide-react';
import { useI18n } from '../context/I18nContext';

const AnalyticsDashboardScreen = () => {
  const navigate = useNavigate();
  const { formatCurrency } = useI18n();
  const [period, setPeriod] = useState('month'); // week, month, quarter, year
  const [data, setData] = useState(null);

  const headerBackButtonStyle = {
    background: 'rgba(255, 255, 255, 0.18)',
    border: '1px solid rgba(255, 255, 255, 0.35)',
    borderRadius,
    padding: '10px 14px',
    minHeight: '42px',
    cursor: 'pointer',
    color: colors.surface,
    fontSize: '14px',
    fontWeight: '700',
    transition: 'all 0.2s ease'
  };

  const periodToggleButtonStyle = (isActive) => ({
    padding: '10px 18px',
    border: '1px solid transparent',
    borderRadius,
    cursor: 'pointer',
    background: isActive ? colors.surface : 'transparent',
    color: isActive ? colors.primary : colors.surface,
    fontSize: '14px',
    fontWeight: '700',
    minHeight: '40px',
    transition: 'all 0.2s ease'
  });

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  const loadAnalytics = () => {
    // Mock data - integrar com API
    const mockData = {
      overview: {
        totalRevenue: 1250000,
        revenueGrowth: 12.5,
        totalSales: 15,
        salesGrowth: 8.3,
        conversionRate: 24.5,
        conversionGrowth: 3.2,
        avgTicket: 83333,
        ticketGrowth: 5.1
      },
      salesByMonth: [
        { month: 'Jan', value: 3, revenue: 250000 },
        { month: 'Fev', value: 2, revenue: 180000 },
        { month: 'Mar', value: 4, revenue: 320000 },
        { month: 'Abr', value: 1, revenue: 90000 },
        { month: 'Mai', value: 3, revenue: 270000 },
        { month: 'Jun', value: 2, revenue: 140000 }
      ],
      leadSource: [
        { source: 'WhatsApp', count: 45, percentage: 35 },
        { source: 'Instagram', count: 38, percentage: 29.7 },
        { source: 'Indicação', count: 25, percentage: 19.5 },
        { source: 'Site', count: 15, percentage: 11.7 },
        { source: 'Outros', count: 5, percentage: 3.9 }
      ],
      conversionFunnel: [
        { stage: 'Novos Leads', count: 128, percentage: 100 },
        { stage: 'Qualificados', count: 95, percentage: 74.2 },
        { stage: 'Em Negociação', count: 42, percentage: 32.8 },
        { stage: 'Proposta Enviada', count: 28, percentage: 21.9 },
        { stage: 'Fechados', count: 15, percentage: 11.7 }
      ],
      topProperties: [
        { name: 'Edifício Central Plaza', sales: 5, revenue: 425000 },
        { name: 'Residencial Jardins', sales: 3, revenue: 315000 },
        { name: 'Condomínio Vista Verde', sales: 3, revenue: 285000 },
        { name: 'Apart. Beira Mar', sales: 2, revenue: 180000 },
        { name: 'Casa Alto Padrão', sales: 2, revenue: 45000 }
      ],
      predictions: {
        nextMonthRevenue: 320000,
        nextMonthSales: 4,
        quarterTarget: 950000,
        quarterProgress: 62.3
      }
    };
    setData(mockData);
  };

  const BarChart = ({ data, maxValue }) => {
    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', height: '200px' }}>
        {data.map((item, idx) => {
          const height = (item.value / maxValue) * 180;
          return (
            <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '100%',
                height: `${height}px`,
                background: `linear-gradient(180deg, ${colors.primary} 0%, ${colors.primary} 100%)`,
                borderRadius: '8px 0 0',
                position: 'relative',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(52, 152, 219, 0.3)'
              }}
              title={`${item.month}: ${item.value} vendas - ${formatCurrency(item.revenue)}`}
              >
                <div style={{
                  position: 'absolute',
                  top: '-24px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  color: '#2c3e50',
                  fontSize: '14px',
                  fontWeight: '700',
                  whiteSpace: 'nowrap'
                }}>
                  {item.value}
                </div>
              </div>
              <div style={{ color: '#7f8c8d', fontSize: '12px', fontWeight: '600' }}>
                {item.month}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const DonutChart = ({ data }) => {
    const total = data.reduce((sum, item) => sum + item.count, 0);
    let currentAngle = -90;

    const chartColors = [colors.primary, colors.error, colors.warning, '#2ecc71', '#9b59b6'];

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <svg width="200" height="200" viewBox="0 0 200 200">
          {data.map((item, idx) => {
            const percentage = (item.count / total) * 100;
            const angle = (percentage / 100) * 360;
            const endAngle = currentAngle + angle;

            const startX = 100 + 70 * Math.cos((currentAngle * Math.PI) / 180);
            const startY = 100 + 70 * Math.sin((currentAngle * Math.PI) / 180);
            const endX = 100 + 70 * Math.cos((endAngle * Math.PI) / 180);
            const endY = 100 + 70 * Math.sin((endAngle * Math.PI) / 180);

            const largeArcFlag = angle > 180 ? 1 : 0;

            const path = `M 100 100 L ${startX} ${startY} A 70 70 0 ${largeArcFlag} 1 ${endX} ${endY} Z`;

            currentAngle = endAngle;

            return (
              <path
                key={idx}
                d={path}
                fill={chartColors[idx]}
                opacity="0.9"
                style={{ cursor: 'pointer', transition: 'opacity 0.3s ease' }}
                onMouseEnter={(e) => e.target.style.opacity = '1'}
                onMouseLeave={(e) => e.target.style.opacity = '0.9'}
              >
                <title>{`${item.source}: ${item.count} leads (${percentage.toFixed(1)}%)`}</title>
              </path>
            );
          })}
          <circle cx="100" cy="100" r="40" fill={colors.surface} />
        </svg>

        <div style={{ flex: 1 }}>
          {data.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: '16px',
                height: '16px',
                borderRadius,
                background: colors[idx]
              }} />
              <div style={{ flex: 1 }}>
                <div style={{ color: '#2c3e50', fontSize: '14px', fontWeight: '600' }}>
                  {item.source}
                </div>
                <div style={{ color: '#7f8c8d', fontSize: '12px' }}>
                  {item.count} leads ({item.percentage}%)
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const FunnelChart = ({ data }) => {
    const maxCount = data[0].count;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {data.map((item, idx) => {
          const width = (item.count / maxCount) * 100;
          const barColors = [colors.primary, '#2ecc71', colors.warning, colors.warning, colors.error];

          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '140px', color: '#2c3e50', fontSize: '14px', fontWeight: '600', textAlign: 'right' }}>
                {item.stage}
              </div>
              <div style={{ flex: 1, position: 'relative' }}>
                <div style={{
                  width: `${width}%`,
                  height: '48px',
                  background: `linear-gradient(90deg, ${barColors[idx]} 0%, ${barColors[idx]}dd 100%)`,
                  borderRadius,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: '16px',
                  color: colors.surface,
                  fontSize: '16px',
                  fontWeight: '700',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  transition: 'all 0.3s ease'
                }}>
                  {item.count} ({item.percentage.toFixed(1)}%)
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  if (!data) {
    return (
      <div style={{ minHeight: '100vh', background: `linear-gradient(135deg, #0f2744 0%, ${colors.primary} 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: colors.surface, fontSize: '24px' }}>Carregando analytics...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: `linear-gradient(135deg, #0f2744 0%, ${colors.primary} 100%)` }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`,
        padding: '24px 16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        marginBottom: '32px'
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', alignItems: 'center', marginBottom: '24px', gap: '16px' }}>
            <button
              onClick={() => navigate('/dashboard')}
              style={headerBackButtonStyle}
            >
              ← Voltar
            </button>

            <div style={{ textAlign: 'center' }}>
              <h1 style={{ margin: 0, color: colors.surface, fontSize: '32px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
                <img src="/logo.png" alt="Logomarca CorretorPRO" style={{ width: '96px', height: '96px', objectFit: 'contain' }} />
                Analytics & Insights
                <span style={{ width: '96px', height: '96px', flexShrink: 0 }} />
              </h1>
              <p style={{ margin: '0px 0 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '16px', textAlign: 'center' }}>
                Análise completa de performance e tendências
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', background: 'rgba(255, 255, 255, 0.15)', borderRadius, padding: '4px', justifySelf: 'end' }}>
              {['week', 'month', 'quarter', 'year'].map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  style={periodToggleButtonStyle(period === p)}
                >
                  {p === 'week' ? 'Semana' : p === 'month' ? 'Mês' : p === 'quarter' ? 'Trimestre' : 'Ano'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px 40px 24px' }}>
        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          <div style={{
            background: colors.surface,
            borderRadius,
            padding: spacing.md,
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius,
                background: `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px'
              }}>
                <DollarSign size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#7f8c8d', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase' }}>
                  Receita Total
                </div>
                <div style={{ color: '#2c3e50', fontSize: '24px', fontWeight: '800' }}>
                  {formatCurrency(data.overview.totalRevenue)}
                </div>
              </div>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: data.overview.revenueGrowth > 0 ? '#2ecc71' : colors.error,
              fontSize: '14px',
              fontWeight: '700'
            }}>
              {data.overview.revenueGrowth > 0 ? '↑' : '↓'} {Math.abs(data.overview.revenueGrowth)}% vs período anterior
            </div>
          </div>

          <div style={{
            background: colors.surface,
            borderRadius,
            padding: spacing.md,
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius,
                background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px'
              }}>
                <TrendingUp size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#7f8c8d', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase' }}>
                  Total de Vendas
                </div>
                <div style={{ color: '#2c3e50', fontSize: '24px', fontWeight: '800' }}>
                  {data.overview.totalSales}
                </div>
              </div>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: data.overview.salesGrowth > 0 ? '#2ecc71' : colors.error,
              fontSize: '14px',
              fontWeight: '700'
            }}>
              {data.overview.salesGrowth > 0 ? '↑' : '↓'} {Math.abs(data.overview.salesGrowth)}% vs período anterior
            </div>
          </div>

          <div style={{
            background: colors.surface,
            borderRadius,
            padding: spacing.md,
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius,
                background: `linear-gradient(135deg, ${colors.warning} 0%, ${colors.warning} 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px'
              }}>
                <Target size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#7f8c8d', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase' }}>
                  Taxa de Conversão
                </div>
                <div style={{ color: '#2c3e50', fontSize: '24px', fontWeight: '800' }}>
                  {data.overview.conversionRate}%
                </div>
              </div>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: data.overview.conversionGrowth > 0 ? '#2ecc71' : colors.error,
              fontSize: '14px',
              fontWeight: '700'
            }}>
              {data.overview.conversionGrowth > 0 ? '↑' : '↓'} {Math.abs(data.overview.conversionGrowth)}% vs período anterior
            </div>
          </div>

          <div style={{
            background: colors.surface,
            borderRadius,
            padding: spacing.md,
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius,
                background: 'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px'
              }}>
                <CreditCard size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#7f8c8d', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase' }}>
                  Ticket Médio
                </div>
                <div style={{ color: '#2c3e50', fontSize: '24px', fontWeight: '800' }}>
                  {formatCurrency(data.overview.avgTicket)}
                </div>
              </div>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: data.overview.ticketGrowth > 0 ? '#2ecc71' : colors.error,
              fontSize: '14px',
              fontWeight: '700'
            }}>
              {data.overview.ticketGrowth > 0 ? '↑' : '↓'} {Math.abs(data.overview.ticketGrowth)}% vs período anterior
            </div>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '24px', marginBottom: '24px' }}>
          <div style={{
            background: colors.surface,
            borderRadius,
            padding: '32px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '24px', color: '#2c3e50', fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart2 size={18} />
              Vendas por Mês
            </h3>
            <BarChart data={data.salesByMonth} maxValue={5} />
          </div>

          <div style={{
            background: colors.surface,
            borderRadius,
            padding: '32px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '24px', color: '#2c3e50', fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={18} />
              Origem dos Leads
            </h3>
            <DonutChart data={data.leadSource} />
          </div>
        </div>

        {/* Funnel */}
        <div style={{
          background: colors.surface,
          borderRadius,
          padding: '32px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
          marginBottom: '24px'
        }}>
          <h3 style={{ marginTop: 0, marginBottom: '24px', color: '#2c3e50', fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Target size={18} />
            Funil de Conversão
          </h3>
          <FunnelChart data={data.conversionFunnel} />
        </div>

        {/* Top Properties & Predictions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '24px' }}>
          <div style={{
            background: colors.surface,
            borderRadius,
            padding: '32px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '24px', color: '#2c3e50', fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Trophy size={18} />
              Top 5 Imóveis
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {data.topProperties.map((property, idx) => (
                <div key={idx} style={{
                  padding: spacing.sm,
                  background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                  borderRadius,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px'
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: colors.surface,
                    fontSize: '18px',
                    fontWeight: '800'
                  }}>
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: '#2c3e50', fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>
                      {property.name}
                    </div>
                    <div style={{ color: '#7f8c8d', fontSize: '14px' }}>
                      {property.sales} vendas • {formatCurrency(property.revenue)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{
            background: colors.surface,
            borderRadius,
            padding: '32px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '24px', color: '#2c3e50', fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} />
              Previsões IA
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{
                padding: spacing.md,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius,
                color: colors.surface,
              }}>
                <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>
                  Previsão Próximo Mês
                </div>
                <div style={{ fontSize: '32px', fontWeight: '800', marginBottom: '4px' }}>
                  {formatCurrency(data.predictions.nextMonthRevenue)}
                </div>
                <div style={{ fontSize: '16px', opacity: 0.9 }}>
                  {data.predictions.nextMonthSales} vendas estimadas
                </div>
              </div>

              <div style={{
                padding: spacing.md,
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                borderRadius,
                color: colors.surface,
              }}>
                <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>
                  Meta do Trimestre
                </div>
                <div style={{ fontSize: '32px', fontWeight: '800', marginBottom: '12px' }}>
                  {formatCurrency(data.predictions.quarterTarget)}
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <div style={{
                    height: '12px',
                    background: 'rgba(255, 255, 255, 0.3)',
                    borderRadius,
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${data.predictions.quarterProgress}%`,
                      background: colors.surface,
                      borderRadius,
                      transition: 'width 1s ease'
                    }} />
                  </div>
                </div>
                <div style={{ fontSize: '16px', opacity: 0.9 }}>
                  {data.predictions.quarterProgress}% concluído
                </div>
              </div>

              <div style={{
                padding: spacing.md,
                background: '#f8f9fa',
                borderRadius,
                color: '#2c3e50'
              }}>
                <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '12px', color: '#7f8c8d', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Info size={16} />
                  Insight da IA
                </div>
                <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.6' }}>
                  Com base no seu ritmo atual, você deve atingir <strong>{data.predictions.quarterProgress > 70 ? '110%' : '95%'}</strong> da meta trimestral. 
                  Recomendo focar em leads com score acima de 75 para maximizar conversões.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboardScreen;

