import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../config/api.config';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const GamificationScreen = () => {
  const navigate = useNavigate();
  const [rankings, setRankings] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [period, setPeriod] = useState('month');
  const [loading, setLoading] = useState(true);

  const badges = [
    { id: 'first_sale', name: 'Primeira Venda', icon: 'trophy', color: '#FFD700', requirement: 'Realizar primeira venda' },
    { id: 'speed_demon', name: 'Velocidade', icon: 'clock', color: '#3b82f6', requirement: 'Fechar venda em menos de 7 dias' },
    { id: 'closer', name: 'Fechador', icon: 'target', color: '#ef4444', requirement: '10 vendas no mês' },
    { id: 'top_performer', name: 'Top Performer', icon: 'star', color: '#8b5cf6', requirement: 'Líder do ranking mensal' },
    { id: 'marathon', name: 'Maratonista', icon: 'analytics', color: '#10b981', requirement: '50+ leads contatados no mês' },
    { id: 'conversion_king', name: 'Rei da Conversão', icon: 'chart', color: '#f59e0b', requirement: 'Taxa de conversão acima de 40%' },
    { id: 'team_player', name: 'Jogador de Equipe', icon: 'handshake', color: '#06b6d4', requirement: 'Ajudar 5+ colegas' },
    { id: 'millionaire', name: 'Milionário', icon: 'money', color: '#22c55e', requirement: 'R$ 1M+ em vendas' }
  ];

  useEffect(() => {
    fetchRankings();
  }, [period]);

  const fetchRankings = async () => {
    try {
      setLoading(true);
      // Mock data - em produção viria da API
      const mockRankings = [
        {
          id: 1,
          name: 'Maria Santos',
          avatar: 'user',
          sales: 18,
          revenue: 2800000,
          leads: 65,
          conversionRate: 27.7,
          badges: ['first_sale', 'closer', 'conversion_king', 'millionaire'],
          points: 1850,
          level: 'Diamante'
        },
        {
          id: 2,
          name: 'Pedro Costa',
          avatar: 'user',
          sales: 15,
          revenue: 2200000,
          leads: 58,
          conversionRate: 25.9,
          badges: ['first_sale', 'closer', 'speed_demon', 'millionaire'],
          points: 1520,
          level: 'Platina'
        },
        {
          id: 3,
          name: 'Ana Paula',
          avatar: 'user',
          sales: 12,
          revenue: 1900000,
          leads: 52,
          conversionRate: 23.1,
          badges: ['first_sale', 'marathon', 'millionaire'],
          points: 1280,
          level: 'Ouro'
        },
        {
          id: 4,
          name: 'Carlos Lima',
          avatar: 'user',
          sales: 10,
          revenue: 1500000,
          leads: 48,
          conversionRate: 20.8,
          badges: ['first_sale', 'team_player', 'millionaire'],
          points: 1050,
          level: 'Prata'
        },
        {
          id: 5,
          name: 'Você',
          avatar: 'user',
          sales: 8,
          revenue: 1200000,
          leads: 42,
          conversionRate: 19.0,
          badges: ['first_sale', 'speed_demon'],
          points: 850,
          level: 'Bronze',
          isCurrentUser: true
        }
      ];

      setRankings(mockRankings);
      setCurrentUser(mockRankings.find(r => r.isCurrentUser));
    } catch (error) {
      console.error('Erro ao buscar rankings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelColor = (level) => {
    const colors = {
      'Diamante': '#b9f2ff',
      'Platina': '#e5e7eb',
      'Ouro': '#fbbf24',
      'Prata': '#d1d5db',
      'Bronze': colors.warning
    };
    return colors[level] || '#f3f4f6';
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0
    }).format(value);
  };

  const getRankMedal = (position) => {
    return `${position}º`;
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8f9fa 0%, #e8eef3 100%)' }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
        color: colors.surface,
        padding: '15px 20px',
        boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: colors.surface,
                cursor: 'pointer',
                padding: '8px 16px',
                borderRadius,
                fontWeight: '600'
              }}
            >
              ← Voltar
            </button>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="trophy" size={18} />
              Ranking & Conquistas
            </h1>
          </div>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius,
              border: 'none',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <option value="week">Esta Semana</option>
            <option value="month">Este Mês</option>
            <option value="quarter">Este Trimestre</option>
            <option value="year">Este Ano</option>
          </select>
        </div>
      </header>

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: spacing.md }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
          {/* Ranking Principal */}
          <div style={{
            background: colors.surface,
            borderRadius: '16px',
            padding: spacing.md,
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
          }}>
            <h2 style={{ margin: '0 0 20px 0', color: colors.textMain, fontSize: '20px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="trophy" size={16} />
              Ranking de Desempenho
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {rankings.map((user, index) => (
                <div
                  key={user.id}
                  style={{
                    padding: spacing.sm,
                    background: user.isCurrentUser 
                      ? 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)'
                      : index < 3 ? '#fafafa' : colors.surface,
                    border: user.isCurrentUser ? '3px solid #3b82f6' : `2px solid ${colors.border}`,
                    borderRadius,
                    display: 'grid',
                    gridTemplateColumns: '60px 1fr auto',
                    gap: '15px',
                    alignItems: 'center',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* Posição e Avatar */}
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '32px', marginBottom: '4px' }}>
                      <MonoIcon name={user.avatar} size={24} />
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: '700' }}>
                      {getRankMedal(index + 1)}
                    </div>
                  </div>

                  {/* Dados do Usuário */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '18px', fontWeight: '700', color: colors.textMain }}>
                        {user.name}
                      </span>
                      <span style={{
                        padding: '4px 10px',
                        background: getLevelColor(user.level),
                        color: colors.textMain,
                        borderRadius,
                        fontSize: '11px',
                        fontWeight: '700'
                      }}>
                        {user.level}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', fontSize: '13px' }}>
                      <div>
                        <span style={{ color: colors.textSecondary }}>Vendas: </span>
                        <span style={{ fontWeight: '700', color: '#10b981' }}>{user.sales}</span>
                      </div>
                      <div>
                        <span style={{ color: colors.textSecondary }}>Receita: </span>
                        <span style={{ fontWeight: '700', color: '#3b82f6' }}>{formatCurrency(user.revenue)}</span>
                      </div>
                      <div>
                        <span style={{ color: colors.textSecondary }}>Leads: </span>
                        <span style={{ fontWeight: '700', color: '#f59e0b' }}>{user.leads}</span>
                      </div>
                      <div>
                        <span style={{ color: colors.textSecondary }}>Conv: </span>
                        <span style={{ fontWeight: '700', color: '#8b5cf6' }}>{user.conversionRate}%</span>
                      </div>
                    </div>

                    {/* Badges */}
                    <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                      {user.badges.slice(0, 5).map(badgeId => {
                        const badge = badges.find(b => b.id === badgeId);
                        return badge ? (
                          <span
                            key={badgeId}
                            title={badge.name}
                            style={{
                              fontSize: '16px',
                              padding: '4px 8px',
                              background: badge.color + '20',
                              borderRadius
                            }}
                          >
                            <MonoIcon name={badge.icon} size={14} />
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>

                  {/* Pontos */}
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: '#8b5cf6' }}>
                      {user.points}
                    </div>
                    <div style={{ fontSize: '11px', color: colors.textSecondary }}>pontos</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Conquistas e Badges */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Seu Progresso */}
            {currentUser && (
              <div style={{
                background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
                borderRadius: '16px',
                padding: spacing.md,
                color: colors.surface,
                boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
              }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '700' }}>
                  Seu Progresso
                </h3>
                <div style={{ fontSize: '48px', textAlign: 'center', margin: '10px 0' }}>
                  <MonoIcon name={currentUser.avatar} size={36} />
                </div>
                <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                  <div style={{ fontSize: '20px', fontWeight: '700' }}>{currentUser.name}</div>
                  <div style={{ fontSize: '14px', opacity: 0.9 }}>Nível {currentUser.level}</div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius, padding: '12px', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                    <span>Progresso até Prata</span>
                    <span>{currentUser.points} / 1050</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.3)', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                    <div style={{
                      background: colors.surface,
                      height: '100%',
                      width: `${(currentUser.points / 1050) * 100}%`,
                      transition: 'width 0.3s'
                    }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius }}>
                    <div style={{ opacity: 0.9 }}>Posição</div>
                    <div style={{ fontSize: '20px', fontWeight: '700' }}>5º</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius }}>
                    <div style={{ opacity: 0.9 }}>Badges</div>
                    <div style={{ fontSize: '20px', fontWeight: '700' }}>{currentUser.badges.length}/{badges.length}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Todas as Conquistas */}
            <div style={{
              background: colors.surface,
              borderRadius: '16px',
              padding: spacing.md,
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}>
              <h3 style={{ margin: '0 0 16px 0', color: colors.textMain, fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="star" size={16} />
                Conquistas Disponíveis
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {badges.map(badge => {
                  const unlocked = currentUser?.badges.includes(badge.id);
                  return (
                    <div
                      key={badge.id}
                      style={{
                        padding: '12px',
                        background: unlocked ? badge.color + '20' : '#f8f9fa',
                        border: `2px solid ${unlocked ? badge.color : colors.border}`,
                        borderRadius,
                        opacity: unlocked ? 1 : 0.6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                      }}
                    >
                      <div style={{ fontSize: '32px' }}>
                        <MonoIcon name={badge.icon} size={22} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '700', color: colors.textMain, fontSize: '14px' }}>
                          {badge.name}
                        </div>
                        <div style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '2px' }}>
                          {badge.requirement}
                        </div>
                      </div>
                      {unlocked && (
                        <div style={{ fontSize: '20px' }}>
                          <MonoIcon name="check" size={16} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GamificationScreen;

