import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';

const GoalsScreen = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview'); // overview, goals, commissions, team
  const [period, setPeriod] = useState('month'); // month, quarter, year
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    type: 'revenue', // revenue, sales, leads
    target: '',
    period: 'month',
    assignTo: 'individual', // individual, team
    reward: '',
    deadline: ''
  });

  const [data, setData] = useState({
    overview: {
      currentRevenue: 320000,
      revenueGoal: 500000,
      currentSales: 4,
      salesGoal: 6,
      currentLeads: 32,
      leadsGoal: 50,
      commission: 28500,
      pendingCommission: 12000
    },
    goals: [
      {
        id: 1,
        title: 'Meta de Receita Mensal',
        type: 'revenue',
        target: 500000,
        current: 320000,
        period: 'Maio 2024',
        status: 'active',
        reward: '3% comiss?o extra',
        daysLeft: 8
      },
      {
        id: 2,
        title: 'Volume de Vendas',
        type: 'sales',
        target: 6,
        current: 4,
        period: 'Maio 2024',
        status: 'active',
        reward: 'R$ 5.000 b?nus',
        daysLeft: 8
      },
      {
        id: 3,
        title: 'Gera??o de Leads',
        type: 'leads',
        target: 50,
        current: 32,
        period: 'Maio 2024',
        status: 'active',
        reward: 'R$ 1.000',
        daysLeft: 8
      },
      {
        id: 4,
        title: 'Meta Trimestral Q2',
        type: 'revenue',
        target: 1200000,
        current: 850000,
        period: 'Q2 2024',
        status: 'active',
        reward: 'R$ 15.000 + viagem',
        daysLeft: 38
      }
    ],
    commissions: [
      {
        id: 1,
        property: 'Edif?cio Central Plaza - Apto 301',
        client: 'Jo?o Silva',
        saleValue: 285000,
        commissionRate: 3,
        commissionValue: 8550,
        status: 'paid',
        date: '2024-05-10',
        paymentDate: '2024-05-15'
      },
      {
        id: 2,
        property: 'Residencial Jardins - Casa 15',
        client: 'Maria Santos',
        saleValue: 420000,
        commissionRate: 3.5,
        commissionValue: 14700,
        status: 'paid',
        date: '2024-05-05',
        paymentDate: '2024-05-10'
      },
      {
        id: 3,
        property: 'Apart. Beira Mar - Cobertura',
        client: 'Carlos Oliveira',
        saleValue: 680000,
        commissionRate: 4,
        commissionValue: 27200,
        status: 'pending',
        date: '2024-05-18',
        expectedPayment: '2024-06-10'
      },
      {
        id: 4,
        property: 'Condom?nio Vista Verde - Lote 8',
        client: 'Ana Paula',
        saleValue: 195000,
        commissionRate: 3,
        commissionValue: 5850,
        status: 'processing',
        date: '2024-05-15',
        expectedPayment: '2024-05-25'
      }
    ],
    teamGoals: [
      {
        member: 'Pedro Santos',
        revenue: 450000,
        goal: 400000,
        sales: 5,
        commission: 15200,
        progress: 112.5
      },
      {
        member: 'Ana Costa',
        revenue: 380000,
        goal: 400000,
        sales: 4,
        commission: 12100,
        progress: 95
      },
      {
        member: 'Jo?o Lima (Voc?)',
        revenue: 320000,
        goal: 500000,
        sales: 4,
        commission: 11400,
        progress: 64
      }
    ]
  });

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return '#2ecc71';
    if (progress >= 70) return colors.warning;
    return colors.error;
  };

  const getStatusBadge = (status) => {
    const styles = {
      paid: { bg: '#2ecc71', text: 'Pago', icon: '?' },
      pending: { bg: colors.warning, text: 'Pendente', icon: 'P' },
      processing: { bg: colors.primary, text: 'Processando', icon: 'R' },
      active: { bg: colors.primary, text: 'Ativa', icon: 'A' },
      completed: { bg: '#2ecc71', text: 'Conclu?da', icon: 'C' }
    };
    const style = styles[status] || styles.active;
    
    return (
      <span style={{
        padding: '6px 12px',
        borderRadius,
        background: style.bg,
        color: colors.surface,
        fontSize: '12px',
        fontWeight: '700',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px'
      }}>
        {style.icon} {style.text}
      </span>
    );
  };

  const handleCreateGoal = () => {
    // API integration
    alert('Meta criada com sucesso!');
    setShowGoalModal(false);
    setNewGoal({
      type: 'revenue',
      target: '',
      period: 'month',
      assignTo: 'individual',
      reward: '',
      deadline: ''
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: `linear-gradient(135deg, #0f2744 0%, ${colors.primary} 100%)` }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`,
        padding: '32px 24px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        marginBottom: '32px'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button
                onClick={() => navigate('/dashboard')}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  borderRadius,
                  padding: '12px 16px',
                  cursor: 'pointer',
                  color: colors.surface,
                  fontSize: '24px',
                  transition: 'all 0.3s ease'
                }}
              >
                &lt;
              </button>
              <div>
                <h1 style={{ margin: 0, color: colors.surface, fontSize: '32px', fontWeight: '800' }}>
                  Metas & Comiss?es
                </h1>
                <p style={{ margin: '8px 0 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '16px' }}>
                  Acompanhe seu desempenho e ganhos
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowGoalModal(true)}
              style={{
                background: `linear-gradient(135deg, ${colors.warning} 0%, ${colors.warning} 100%)`,
                border: 'none',
                borderRadius: '16px',
                padding: `${spacing.sm} 32px`,
                cursor: 'pointer',
                color: colors.surface,
                fontSize: '16px',
                fontWeight: '700',
                boxShadow: '0 8px 20px rgba(243, 156, 18, 0.4)',
                transition: 'all 0.3s ease'
              }}
            >
              + Nova Meta
            </button>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '8px', background: 'rgba(255, 255, 255, 0.15)', borderRadius, padding: '4px' }}>
            {['overview', 'goals', 'commissions', 'team'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius,
                  cursor: 'pointer',
                  background: activeTab === tab ? colors.surface : 'transparent',
                  color: activeTab === tab ? colors.primary : colors.surface,
                  fontSize: '14px',
                  fontWeight: '700',
                  transition: 'all 0.3s ease'
                }}
              >
                {tab === 'overview' ? 'Vis?o Geral' : 
                 tab === 'goals' ? 'Metas' :
                 tab === 'commissions' ? 'Comiss?es' : 'Equipe'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px 40px 24px' }}>
        
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            {/* Quick Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '32px' }}>
              <div style={{
                background: colors.surface,
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: '100px',
                  height: '100px',
                  background: `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`,
                  borderRadius: '0 0 0 100%',
                  opacity: 0.1
                }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: '36px', marginBottom: '8px' }}>??</div>
                  <div style={{ color: '#7f8c8d', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Receita do M?s
                  </div>
                  <div style={{ color: '#2c3e50', fontSize: '28px', fontWeight: '800', marginBottom: '12px' }}>
                    {formatCurrency(data.overview.currentRevenue)}
                  </div>
                  <div style={{
                    height: '8px',
                    background: '#ecf0f1',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${(data.overview.currentRevenue / data.overview.revenueGoal) * 100}%`,
                      background: `linear-gradient(90deg, #2ecc71 0%, ${colors.success} 100%)`,
                      transition: 'width 1s ease'
                    }} />
                  </div>
                  <div style={{ color: '#7f8c8d', fontSize: '13px' }}>
                    Meta: {formatCurrency(data.overview.revenueGoal)} ({Math.round((data.overview.currentRevenue / data.overview.revenueGoal) * 100)}%)
                  </div>
                </div>
              </div>

              <div style={{
                background: colors.surface,
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: '100px',
                  height: '100px',
                  background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`,
                  borderRadius: '0 0 0 100%',
                  opacity: 0.1
                }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: '36px', marginBottom: '8px' }}>??</div>
                  <div style={{ color: '#7f8c8d', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Vendas Realizadas
                  </div>
                  <div style={{ color: '#2c3e50', fontSize: '28px', fontWeight: '800', marginBottom: '12px' }}>
                    {data.overview.currentSales} vendas
                  </div>
                  <div style={{
                    height: '8px',
                    background: '#ecf0f1',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${(data.overview.currentSales / data.overview.salesGoal) * 100}%`,
                      background: `linear-gradient(90deg, ${colors.primary} 0%, ${colors.primary} 100%)`,
                      transition: 'width 1s ease'
                    }} />
                  </div>
                  <div style={{ color: '#7f8c8d', fontSize: '13px' }}>
                    Meta: {data.overview.salesGoal} vendas ({Math.round((data.overview.currentSales / data.overview.salesGoal) * 100)}%)
                  </div>
                </div>
              </div>

              <div style={{
                background: colors.surface,
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: '100px',
                  height: '100px',
                  background: `linear-gradient(135deg, ${colors.warning} 0%, ${colors.warning} 100%)`,
                  borderRadius: '0 0 0 100%',
                  opacity: 0.1
                }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: '36px', marginBottom: '8px' }}>?</div>
                  <div style={{ color: '#7f8c8d', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Leads Capturados
                  </div>
                  <div style={{ color: '#2c3e50', fontSize: '28px', fontWeight: '800', marginBottom: '12px' }}>
                    {data.overview.currentLeads} leads
                  </div>
                  <div style={{
                    height: '8px',
                    background: '#ecf0f1',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${(data.overview.currentLeads / data.overview.leadsGoal) * 100}%`,
                      background: `linear-gradient(90deg, ${colors.warning} 0%, ${colors.warning} 100%)`,
                      transition: 'width 1s ease'
                    }} />
                  </div>
                  <div style={{ color: '#7f8c8d', fontSize: '13px' }}>
                    Meta: {data.overview.leadsGoal} leads ({Math.round((data.overview.currentLeads / data.overview.leadsGoal) * 100)}%)
                  </div>
                </div>
              </div>

              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4)',
                color: colors.surface
              }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>??</div>
                <div style={{ fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px', opacity: 0.9 }}>
                  Total de Comiss?es
                </div>
                <div style={{ fontSize: '28px', fontWeight: '800', marginBottom: '4px' }}>
                  {formatCurrency(data.overview.commission)}
                </div>
                <div style={{ fontSize: '13px', opacity: 0.9, marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                  + {formatCurrency(data.overview.pendingCommission)} pendente
                </div>
              </div>
            </div>

            {/* Active Goals */}
            <div style={{
              background: colors.surface,
              borderRadius: '20px',
              padding: '32px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
              marginBottom: '24px'
            }}>
              <h3 style={{ marginTop: 0, marginBottom: '24px', color: '#2c3e50', fontSize: '22px', fontWeight: '800' }}>
                Metas Ativas
              </h3>
              <div style={{ display: 'grid', gap: '16px' }}>
                {data.goals.filter(g => g.status === 'active').map(goal => (
                  <div key={goal.id} style={{
                    padding: spacing.md,
                    background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                    borderRadius: '16px',
                    border: `3px solid ${getProgressColor((goal.current / goal.target) * 100)}`
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: '0 0 8px 0', color: '#2c3e50', fontSize: '18px', fontWeight: '700' }}>
                          {goal.title}
                        </h4>
                        <p style={{ margin: '0 0 8px 0', color: '#7f8c8d', fontSize: '14px' }}>
                          {goal.period} ? {goal.daysLeft} dias restantes
                        </p>
                        <p style={{ margin: 0, color: colors.warning, fontSize: '14px', fontWeight: '600' }}>
                          ?? {goal.reward}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: '#2c3e50', fontSize: '28px', fontWeight: '800' }}>
                          {Math.round((goal.current / goal.target) * 100)}%
                        </div>
                        <div style={{ color: '#7f8c8d', fontSize: '14px' }}>
                          {goal.type === 'revenue' 
                            ? `${formatCurrency(goal.current)} / ${formatCurrency(goal.target)}`
                            : `${goal.current} / ${goal.target}`
                          }
                        </div>
                      </div>
                    </div>
                    <div style={{
                      height: '12px',
                      background: '#ecf0f1',
                      borderRadius,
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${Math.min((goal.current / goal.target) * 100, 100)}%`,
                        background: `linear-gradient(90deg, ${getProgressColor((goal.current / goal.target) * 100)} 0%, ${getProgressColor((goal.current / goal.target) * 100)}dd 100%)`,
                        transition: 'width 1s ease',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Goals Tab */}
        {activeTab === 'goals' && (
          <div style={{
            background: colors.surface,
            borderRadius: '20px',
            padding: '32px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '24px', color: '#2c3e50', fontSize: '22px', fontWeight: '800' }}>
              Todas as Metas
            </h3>
            <div style={{ display: 'grid', gap: '16px' }}>
              {data.goals.map(goal => (
                <div key={goal.id} style={{
                  padding: spacing.md,
                  background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                  borderRadius: '16px',
                  border: `2px solid ${goal.status === 'active' ? getProgressColor((goal.current / goal.target) * 100) : '#bdc3c7'}`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <h4 style={{ margin: 0, color: '#2c3e50', fontSize: '18px', fontWeight: '700' }}>
                          {goal.title}
                        </h4>
                        {getStatusBadge(goal.status)}
                      </div>
                      <p style={{ margin: '0 0 8px 0', color: '#7f8c8d', fontSize: '14px' }}>
                        {goal.period} ? {goal.daysLeft} dias restantes
                      </p>
                      <p style={{ margin: 0, color: colors.warning, fontSize: '14px', fontWeight: '600' }}>
                        ?? {goal.reward}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: '#2c3e50', fontSize: '28px', fontWeight: '800' }}>
                        {Math.round((goal.current / goal.target) * 100)}%
                      </div>
                      <div style={{ color: '#7f8c8d', fontSize: '14px' }}>
                        {goal.type === 'revenue' 
                          ? `${formatCurrency(goal.current)} / ${formatCurrency(goal.target)}`
                          : `${goal.current} / ${goal.target}`
                        }
                      </div>
                    </div>
                  </div>
                  <div style={{
                    height: '12px',
                    background: '#ecf0f1',
                    borderRadius,
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min((goal.current / goal.target) * 100, 100)}%`,
                      background: `linear-gradient(90deg, ${getProgressColor((goal.current / goal.target) * 100)} 0%, ${getProgressColor((goal.current / goal.target) * 100)}dd 100%)`,
                      transition: 'width 1s ease'
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Commissions Tab */}
        {activeTab === 'commissions' && (
          <div style={{
            background: colors.surface,
            borderRadius: '20px',
            padding: '32px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '24px', color: '#2c3e50', fontSize: '22px', fontWeight: '800' }}>
              Hist?rico de Comiss?es
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 12px' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', color: '#7f8c8d', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', padding: '12px' }}>
                      Im?vel
                    </th>
                    <th style={{ textAlign: 'left', color: '#7f8c8d', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', padding: '12px' }}>
                      Cliente
                    </th>
                    <th style={{ textAlign: 'right', color: '#7f8c8d', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', padding: '12px' }}>
                      Valor Venda
                    </th>
                    <th style={{ textAlign: 'center', color: '#7f8c8d', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', padding: '12px' }}>
                      Taxa
                    </th>
                    <th style={{ textAlign: 'right', color: '#7f8c8d', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', padding: '12px' }}>
                      Comiss?o
                    </th>
                    <th style={{ textAlign: 'center', color: '#7f8c8d', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', padding: '12px' }}>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.commissions.map(comm => (
                    <tr key={comm.id} style={{
                      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                      transition: 'all 0.3s ease'
                    }}>
                      <td style={{ padding: '12px', borderRadius: '0 0 12px 0' }}>
                        <div style={{ color: '#2c3e50', fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>
                          {comm.property}
                        </div>
                        <div style={{ color: '#7f8c8d', fontSize: '12px' }}>
                          {comm.date}
                        </div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ color: '#2c3e50', fontSize: '14px', fontWeight: '600' }}>
                          {comm.client}
                        </div>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <div style={{ color: '#2c3e50', fontSize: '14px', fontWeight: '700' }}>
                          {formatCurrency(comm.saleValue)}
                        </div>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <span style={{
                          padding: '6px 12px',
                          borderRadius,
                          background: colors.primary,
                          color: colors.surface,
                          fontSize: '12px',
                          fontWeight: '700'
                        }}>
                          {comm.commissionRate}%
                        </span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <div style={{ color: '#2ecc71', fontSize: '16px', fontWeight: '800' }}>
                          {formatCurrency(comm.commissionValue)}
                        </div>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', borderRadius: '0 12px 12px 0' }}>
                        {getStatusBadge(comm.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary */}
            <div style={{
              marginTop: '32px',
              padding: spacing.md,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '16px',
              color: colors.surface,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '24px'
            }}>
              <div>
                <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total Pago</div>
                <div style={{ fontSize: '28px', fontWeight: '800' }}>
                  {formatCurrency(data.commissions.filter(c => c.status === 'paid').reduce((sum, c) => sum + c.commissionValue, 0))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>A Receber</div>
                <div style={{ fontSize: '28px', fontWeight: '800' }}>
                  {formatCurrency(data.commissions.filter(c => c.status !== 'paid').reduce((sum, c) => sum + c.commissionValue, 0))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total Geral</div>
                <div style={{ fontSize: '28px', fontWeight: '800' }}>
                  {formatCurrency(data.commissions.reduce((sum, c) => sum + c.commissionValue, 0))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Team Tab */}
        {activeTab === 'team' && (
          <div style={{
            background: colors.surface,
            borderRadius: '20px',
            padding: '32px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '24px', color: '#2c3e50', fontSize: '22px', fontWeight: '800' }}>
              Performance da Equipe
            </h3>
            <div style={{ display: 'grid', gap: '16px' }}>
              {data.teamGoals.map((member, idx) => (
                <div key={idx} style={{
                  padding: spacing.md,
                  background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                  borderRadius: '16px',
                  border: `2px solid ${getProgressColor(member.progress)}`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 8px 0', color: '#2c3e50', fontSize: '18px', fontWeight: '700' }}>
                        {member.member}
                      </h4>
                      <div style={{ color: '#7f8c8d', fontSize: '14px' }}>
                        {member.sales} vendas ? {formatCurrency(member.revenue)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: getProgressColor(member.progress), fontSize: '32px', fontWeight: '800' }}>
                        {Math.round(member.progress)}%
                      </div>
                      <div style={{ color: '#7f8c8d', fontSize: '12px' }}>
                        Meta: {formatCurrency(member.goal)}
                      </div>
                      <div style={{ color: '#2ecc71', fontSize: '14px', fontWeight: '700', marginTop: '4px' }}>
                        ?? {formatCurrency(member.commission)}
                      </div>
                    </div>
                  </div>
                  <div style={{
                    height: '12px',
                    background: '#ecf0f1',
                    borderRadius,
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(member.progress, 100)}%`,
                      background: `linear-gradient(90deg, ${getProgressColor(member.progress)} 0%, ${getProgressColor(member.progress)}dd 100%)`,
                      transition: 'width 1s ease'
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal - Nova Meta */}
      {showGoalModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: spacing.md
        }}>
          <div style={{
            background: colors.surface,
            borderRadius: '24px',
            padding: '40px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
          }}>
            <h2 style={{ marginTop: 0, color: '#2c3e50', fontSize: '28px', fontWeight: '800', marginBottom: '24px' }}>
              + Nova Meta
            </h2>

            <div style={{ display: 'grid', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                  Tipo de Meta *
                </label>
                <select
                  value={newGoal.type}
                  onChange={(e) => setNewGoal({ ...newGoal, type: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius,
                    border: `2px solid ${colors.border}`,
                    fontSize: '16px',
                    cursor: 'pointer',
                    boxSizing: 'border-box'
                  }}
                >
                  <option value="revenue">?? Receita</option>
                  <option value="sales">?? Volume de Vendas</option>
                  <option value="leads">Gera??o de Leads</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                  Valor da Meta *
                </label>
                <input
                  type="number"
                  value={newGoal.target}
                  onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })}
                  placeholder={newGoal.type === 'revenue' ? 'Ex: 500000' : 'Ex: 10'}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius,
                    border: `2px solid ${colors.border}`,
                    fontSize: '16px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                    Per?odo
                  </label>
                  <select
                    value={newGoal.period}
                    onChange={(e) => setNewGoal({ ...newGoal, period: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '14px',
                      borderRadius,
                      border: `2px solid ${colors.border}`,
                      fontSize: '16px',
                      cursor: 'pointer',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="month">Mensal</option>
                    <option value="quarter">Trimestral</option>
                    <option value="year">Anual</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                    Atribuir para
                  </label>
                  <select
                    value={newGoal.assignTo}
                    onChange={(e) => setNewGoal({ ...newGoal, assignTo: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '14px',
                      borderRadius,
                      border: `2px solid ${colors.border}`,
                      fontSize: '16px',
                      cursor: 'pointer',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="individual">Individual</option>
                    <option value="team">Equipe</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                  Recompensa
                </label>
                <input
                  type="text"
                  value={newGoal.reward}
                  onChange={(e) => setNewGoal({ ...newGoal, reward: e.target.value })}
                  placeholder="Ex: 3% comiss?o extra"
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius,
                    border: `2px solid ${colors.border}`,
                    fontSize: '16px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                  Prazo Final *
                </label>
                <input
                  type="date"
                  value={newGoal.deadline}
                  onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius,
                    border: `2px solid ${colors.border}`,
                    fontSize: '16px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
              <button
                onClick={() => setShowGoalModal(false)}
                style={{
                  flex: 1,
                  padding: spacing.sm,
                  borderRadius,
                  border: `2px solid ${colors.border}`,
                  background: colors.surface,
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#7f8c8d',
                  transition: 'all 0.3s ease'
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateGoal}
                disabled={!newGoal.target || !newGoal.deadline}
                style={{
                  flex: 1,
                  padding: spacing.sm,
                  borderRadius,
                  border: 'none',
                  background: newGoal.target && newGoal.deadline
                    ? `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`
                    : '#bdc3c7',
                  cursor: newGoal.target && newGoal.deadline ? 'pointer' : 'not-allowed',
                  fontSize: '16px',
                  fontWeight: '700',
                  color: colors.surface,
                  boxShadow: newGoal.target && newGoal.deadline ? '0 6px 20px rgba(46, 204, 113, 0.4)' : 'none',
                  transition: 'all 0.3s ease'
                }}
              >
                Criar Meta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalsScreen;

