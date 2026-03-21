import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../config/api.config';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const TeamManagementScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('membros');
  const [showEventModal, setShowEventModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState('all');
  const [loading, setLoading] = useState(true);
  const [teamData, setTeamData] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [selectedMembersToAdd, setSelectedMembersToAdd] = useState([]);
  const [coachForm, setCoachForm] = useState({
    leadStatus: 'novo',
    channel: 'whatsapp',
    objection: 'avaliando',
    tone: 'consultivo'
  });
  const [coachResult, setCoachResult] = useState(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState('');

  const getEventTypeColor = (type) => {
    const eventColors = {
      meeting: '#0099FF',
      visit: colors.success,
      training: colors.warning,
      deadline: colors.error,
      other: '#6c63ff'
    };
    return eventColors[type] || eventColors.other;
  };

  const getEventTypeIcon = (type) => {
    const icons = {
      meeting: 'team',
      visit: 'building',
      training: 'cap',
      deadline: 'clock',
      other: 'pin'
    };
    return icons[type] || icons.other;
  };

  const [events, setEvents] = useState([
    { id: 1, title: 'Reunião de Equipe', date: '2026-01-27', time: '09:00', assignedTo: [1, 2, 3, 4], type: 'meeting', status: 'pending' },
    { id: 2, title: 'Visita Empreendimento X', date: '2026-01-28', time: '14:00', assignedTo: [1, 3], type: 'visit', status: 'pending' },
    { id: 3, title: 'Treinamento Vendas', date: '2026-01-29', time: '10:00', assignedTo: [1, 2, 3, 4], type: 'training', status: 'pending' },
    { id: 4, title: 'Follow-up Leads', date: '2026-01-30', time: '16:00', assignedTo: [2, 4], type: 'deadline', status: 'pending' },
  ]);

  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    description: '',
    assignedTo: [],
    type: 'meeting',
    location: ''
  });

  // Dados mock da equipe (em produção viria da API)
  useEffect(() => {
    const mockTeamData = {
      _id: location.state?.teamId || 'team-1',
      name: 'Equipe Vendas SP',
      description: 'Equipe especializada em vendas de imóveis',
      leader: 'João Silva',
      members: [
        { id: 1, name: 'Maria Santos', role: 'member', avatar: 'user', sales: 15, leads: 42, conversionRate: 35.7 },
        { id: 2, name: 'Pedro Costa', role: 'member', avatar: 'user', sales: 12, leads: 38, conversionRate: 31.6 },
        { id: 3, name: 'Ana Paula', role: 'co-leader', avatar: 'user', sales: 18, leads: 45, conversionRate: 40.0 },
        { id: 4, name: 'Carlos Lima', role: 'member', avatar: 'user', sales: 10, leads: 35, conversionRate: 28.6 },
      ]
    };

    setTeamData(mockTeamData);
    setLoading(false);
  }, [location]);

  // Buscar usuários disponíveis
  const fetchAvailableUsers = async () => {
    try {
      const response = await api.get('/team/users/available');
      setAvailableUsers(response.data.users || []);
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      setError('Erro ao carregar usuários disponíveis');
    }
  };

  useEffect(() => {
    if (showAddMemberModal) {
      fetchAvailableUsers();
    }
  }, [showAddMemberModal]);

  const requestCoach = async () => {
    try {
      setCoachError('');
      setCoachLoading(true);
      const { data } = await api.post('/ai/sales-coach', coachForm);
      setCoachResult(data.coaching || null);
    } catch (err) {
      console.error('Erro ao gerar coaching IA:', err);
      setCoachError('Não foi possível gerar o roteiro agora. Tente novamente.');
    } finally {
      setCoachLoading(false);
    }
  };

  // Calcular métricas da equipe
  const teamMetrics = teamData ? {
    totalSales: teamData.members.reduce((sum, m) => sum + m.sales, 0),
    totalLeads: teamData.members.reduce((sum, m) => sum + m.leads, 0),
    avgConversion: (teamData.members.reduce((sum, m) => sum + m.conversionRate, 0) / teamData.members.length).toFixed(1),
    topPerformer: teamData.members.reduce((prev, current) => (prev.sales > current.sales) ? prev : current)
  } : null;

  // Filtrar eventos por membro
  const filteredEvents = selectedMember === 'all' 
    ? events 
    : events.filter(e => e.assignedTo.includes(parseInt(selectedMember)));

  const handleCreateEvent = (e) => {
    e.preventDefault();
    const event = {
      id: Date.now(),
      ...newEvent,
      status: 'pending'
    };
    setEvents([...events, event]);
    setShowEventModal(false);
    setNewEvent({
      title: '',
      date: '',
      time: '',
      description: '',
      assignedTo: [],
      type: 'meeting',
      location: ''
    });
    alert('Evento criado com sucesso!');
  };

  const handleToggleMember = (memberId) => {
    setNewEvent(prev => ({
      ...prev,
      assignedTo: prev.assignedTo.includes(memberId)
        ? prev.assignedTo.filter(id => id !== memberId)
        : [...prev.assignedTo, memberId]
    }));
  };

  const handleAddMembers = async () => {
    if (selectedMembersToAdd.length === 0) {
      setError('Selecione pelo menos um membro');
      return;
    }

    try {
      setLoading(true);
      // Simulando adição de membros
      const newMembers = availableUsers.filter(u => selectedMembersToAdd.includes(u._id));
      
      newMembers.forEach(member => {
        setTeamData(prev => ({
          ...prev,
          members: [...prev.members, {
            id: member._id,
            name: member.name,
            role: 'member',
            avatar: 'user',
            sales: 0,
            leads: 0,
            conversionRate: 0
          }]
        }));
      });

      setSelectedMembersToAdd([]);
      setShowAddMemberModal(false);
      setSearchTerm('');
      alert(`${newMembers.length} membro(s) adicionado(s) com sucesso!`);
    } catch (error) {
      console.error('Erro ao adicionar membros:', error);
      setError('Erro ao adicionar membros');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = (memberId) => {
    if (confirm('Tem certeza que deseja remover este membro?')) {
      setTeamData(prev => ({
        ...prev,
        members: prev.members.filter(m => m.id !== memberId)
      }));
      alert('Membro removido com sucesso!');
    }
  };

  if (loading || !teamData) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: spacing.md }}>
            <MonoIcon name="clock" size={32} />
          </div>
          <p>Carregando dados da equipe...</p>
        </div>
      </div>
    );
  }

  // Verificar se plano Infinity (sem acesso a equipe)
  const userPlan = typeof localStorage !== 'undefined' ? localStorage.getItem('plan') || 'pro' : 'pro';
  if (userPlan === 'infinity') {
    return (
      <div style={{ minHeight: '100vh', background: `linear-gradient(135deg, #0f2744 0%, ${colors.primary} 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: spacing.md }}>
        <div style={{ background: colors.surface, padding: '32px', borderRadius: '16px', maxWidth: '520px', width: '100%', boxShadow: '0 12px 30px rgba(0,0,0,0.15)', textAlign: 'center' }}>
          <h2 style={{ margin: 0, marginBottom: '12px', color: colors.primary, fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <MonoIcon name="user" size={16} />
            Plano Individual
          </h2>
          <p style={{ margin: 0, marginBottom: spacing.md, color: colors.textSecondary, fontSize: '14px' }}>O plano Infinity é apenas para você. Gerenciamento de equipe não está disponível.</p>
          <p style={{ margin: 0, marginBottom: '24px', color: colors.textTertiary, fontSize: '13px' }}>Para gerenciar uma equipe, faça upgrade para o plano Equipe (até 20 corretores) ou Construtora (até 15).</p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => navigate('/subscription')} style={{ flex: 1, padding: '12px', borderRadius, border: 'none', background: `linear-gradient(135deg, ${colors.warning} 0%, ${colors.warning} 100%)`, color: colors.surface, fontWeight: '800', cursor: 'pointer' }}>Fazer Upgrade</button>
            <button onClick={() => navigate('/dashboard')} style={{ flex: 1, padding: '12px', borderRadius, border: '1px solid #dfe6e9', background: colors.surface, color: colors.primary, fontWeight: '700', cursor: 'pointer' }}>Voltar</button>
          </div>
        </div>
      </div>
    );
  }

  const filteredUsers = availableUsers.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      {/* Header */}
      <header style={{ 
        background: `linear-gradient(135deg, ${colors.primary} 0%, #0099FF 100%)`, 
        color: colors.surface, 
        padding: spacing.md,
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button 
            onClick={() => navigate('/dashboard')} 
            style={{ 
              background: 'rgba(255,255,255,0.2)', 
              border: 'none', 
              color: colors.surface, 
              fontSize: '18px', 
              cursor: 'pointer',
              padding: '10px 20px',
              borderRadius,
              transition: 'background 0.3s'
            }}
          >
            ← Voltar
          </button>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <MonoIcon name="team" size={18} />
              {teamData.name}
            </h1>
            <p style={{ margin: '5px 0 0 0', opacity: 0.9 }}>Gestão de Equipe - Líder: {teamData.leader}</p>
          </div>
          <button 
            onClick={() => navigate('/login')} 
            style={{ 
              padding: '10px 20px', 
              background: 'rgba(255,255,255,0.2)', 
              color: colors.surface, 
              border: `1px solid ${colors.surface}`, 
              borderRadius, 
              cursor: 'pointer' 
            }}
          >
            Sair
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: `${spacing.lg} 20px` }}>
        {/* Métricas da Equipe */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '20px', 
          marginBottom: '30px' 
        }}>
          <div style={{ 
            background: 'linear-gradient(135deg, #0099FF 0%, #0066CC 100%)', 
            padding: '25px', 
            borderRadius: '16px',
            color: colors.surface,
            boxShadow: '0 4px 12px rgba(0,153,255,0.3)'
          }}>
            <div style={{ fontSize: '36px', marginBottom: '10px' }}>
              <MonoIcon name="chart" size={26} />
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '5px' }}>{teamMetrics.totalSales}</div>
            <div style={{ opacity: 0.9 }}>Vendas Totais do Mês</div>
          </div>

          <div style={{ 
            background: `linear-gradient(135deg, ${colors.success} 0%, #229954 100%)`, 
            padding: '25px', 
            borderRadius: '16px',
            color: colors.surface,
            boxShadow: '0 4px 12px rgba(39,174,96,0.3)'
          }}>
            <div style={{ fontSize: '36px', marginBottom: '10px' }}>
              <MonoIcon name="target" size={26} />
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '5px' }}>{teamMetrics.totalLeads}</div>
            <div style={{ opacity: 0.9 }}>Leads em Atendimento</div>
          </div>

          <div style={{ 
            background: `linear-gradient(135deg, ${colors.warning} 0%, ${colors.warning} 100%)`, 
            padding: '25px', 
            borderRadius: '16px',
            color: colors.surface,
            boxShadow: '0 4px 12px rgba(243,156,18,0.3)'
          }}>
            <div style={{ fontSize: '36px', marginBottom: '10px' }}>
              <MonoIcon name="analytics" size={26} />
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '5px' }}>{teamMetrics.avgConversion}%</div>
            <div style={{ opacity: 0.9 }}>Taxa de Conversão Média</div>
          </div>

          <div style={{ 
            background: `linear-gradient(135deg, ${colors.error} 0%, ${colors.error} 100%)`, 
            padding: '25px', 
            borderRadius: '16px',
            color: colors.surface,
            boxShadow: '0 4px 12px rgba(231,76,60,0.3)'
          }}>
            <div style={{ fontSize: '36px', marginBottom: '10px' }}>
              <MonoIcon name="trophy" size={26} />
            </div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '5px' }}>{teamMetrics.topPerformer.name}</div>
            <div style={{ opacity: 0.9 }}>Melhor Performer ({teamMetrics.topPerformer.sales} vendas)</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ 
          display: 'flex', 
          gap: '10px', 
          marginBottom: '25px',
          borderBottom: `2px solid ${colors.border}`,
          paddingBottom: '0'
        }}>
          {['agenda', 'membros', 'resultados', 'treinamento'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '15px 30px',
                background: activeTab === tab ? colors.surface : 'transparent',
                border: 'none',
                borderBottom: activeTab === tab ? '3px solid #0099FF' : '3px solid transparent',
                color: activeTab === tab ? '#0099FF' : colors.textSecondary,
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: activeTab === tab ? '700' : '500',
                transition: 'all 0.3s',
                textTransform: 'capitalize'
              }}
            >
              {tab === 'agenda' && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <MonoIcon name="calendar" size={14} />
                  Agenda da Equipe
                </span>
              )}
              {tab === 'membros' && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <MonoIcon name="team" size={14} />
                  Membros
                </span>
              )}
              {tab === 'resultados' && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <MonoIcon name="chart" size={14} />
                  Resultados
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Conteúdo das Tabs */}
        {activeTab === 'agenda' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
              <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <label style={{ fontWeight: '600', color: colors.textMain }}>Filtrar por:</label>
                <select 
                  value={selectedMember}
                  onChange={(e) => setSelectedMember(e.target.value)}
                  style={{
                    padding: '10px 15px',
                    borderRadius,
                    border: `2px solid ${colors.border}`,
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">Toda a Equipe</option>
                  {teamData.members.map(member => (
                    <option key={member.id} value={member.id}>{member.name}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => setShowEventModal(true)}
                style={{
                  padding: '12px 24px',
                  background: 'linear-gradient(135deg, #0099FF 0%, #0066CC 100%)',
                  color: colors.surface,
                  border: 'none',
                  borderRadius,
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  boxShadow: '0 4px 12px rgba(0,153,255,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <MonoIcon name="star" size={14} />
                Criar Evento
              </button>
            </div>

            {/* Lista de Eventos */}
            <div style={{ display: 'grid', gap: '15px' }}>
              {filteredEvents.length === 0 ? (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '60px 20px', 
                  background: colors.surface, 
                  borderRadius,
                  color: colors.textTertiary
                }}>
                  <div style={{ fontSize: '64px', marginBottom: spacing.md }}>
                    <MonoIcon name="calendar" size={36} />
                  </div>
                  <p style={{ fontSize: '18px' }}>Nenhum evento encontrado</p>
                </div>
              ) : (
                filteredEvents.map(event => (
                  <div 
                    key={event.id} 
                    style={{ 
                      background: colors.surface, 
                      padding: spacing.md, 
                      borderRadius,
                      borderLeft: `5px solid ${getEventTypeColor(event.type)}`,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '28px' }}>
                          <MonoIcon name={getEventTypeIcon(event.type)} size={18} />
                        </span>
                        <h3 style={{ margin: 0, fontSize: '18px', color: colors.textMain }}>{event.title}</h3>
                      </div>
                      <div style={{ display: 'flex', gap: '20px', color: colors.textSecondary, fontSize: '14px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <MonoIcon name="calendar" size={12} />
                          {new Date(event.date).toLocaleDateString('pt-BR')}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <MonoIcon name="clock" size={12} />
                          {event.time}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <MonoIcon name="team" size={12} />
                          {event.assignedTo.length} membro(s)
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button style={{
                        padding: '8px 16px',
                        background: colors.success,
                        color: colors.surface,
                        border: 'none',
                        borderRadius,
                        cursor: 'pointer'
                      }}>
                        ✓ Concluir
                      </button>
                      <button style={{
                        padding: '8px 16px',
                        background: colors.error,
                        color: colors.surface,
                        border: 'none',
                        borderRadius,
                        cursor: 'pointer'
                      }}>
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'membros' && (
          <div style={{ display: 'grid', gap: '20px' }}>
            {teamData.members.map(member => (
              <div 
                key={member.id}
                style={{
                  background: colors.surface,
                  padding: '25px',
                  borderRadius: '16px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flex: 1 }}>
                  <div style={{ 
                    fontSize: '48px', 
                    background: `linear-gradient(135deg, #f0f0f0 0%, ${colors.border} 100%)`,
                    width: '70px',
                    height: '70px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <MonoIcon name={member.avatar} size={28} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '20px', color: colors.textMain }}>{member.name}</h3>
                    <p style={{ margin: '5px 0 0 0', color: colors.textSecondary }}>
                      {member.role === 'co-leader' ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <MonoIcon name="star" size={12} />
                          Co-Líder
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <MonoIcon name="user" size={12} />
                          Membro
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '30px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0099FF' }}>{member.sales}</div>
                    <div style={{ fontSize: '13px', color: colors.textSecondary }}>Vendas</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: colors.success }}>{member.leads}</div>
                    <div style={{ fontSize: '13px', color: colors.textSecondary }}>Leads</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: colors.warning }}>{member.conversionRate}%</div>
                    <div style={{ fontSize: '13px', color: colors.textSecondary }}>Conversão</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button style={{
                    padding: '10px 20px',
                    background: '#0099FF',
                    color: colors.surface,
                    border: 'none',
                    borderRadius,
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}>
                    Ver Agenda
                  </button>
                  {member.role !== 'co-leader' && (
                    <button 
                      onClick={() => handleRemoveMember(member.id)}
                      style={{
                        padding: '10px 20px',
                        background: colors.error,
                        color: colors.surface,
                        border: 'none',
                        borderRadius,
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>
            ))}
            
            <button 
              onClick={() => setShowAddMemberModal(true)}
              style={{
                padding: spacing.md,
                background: `linear-gradient(135deg, ${colors.success} 0%, #229954 100%)`,
                color: colors.surface,
                border: 'none',
                borderRadius,
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                boxShadow: '0 4px 12px rgba(39,174,96,0.3)'
              }}
            >
              <MonoIcon name="star" size={14} />
              Adicionar Novo Membro
            </button>
          </div>
        )}

        {activeTab === 'resultados' && (
          <div>
            <div style={{ 
              background: colors.surface, 
              padding: spacing.lg, 
              borderRadius: '16px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              marginBottom: spacing.md
            }}>
              <h2 style={{ margin: '0 0 20px 0', color: colors.textMain, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="chart" size={16} />
                Ranking de Performance
              </h2>
              {teamData.members
                .sort((a, b) => b.sales - a.sales)
                .map((member, index) => (
                  <div 
                    key={member.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: spacing.md,
                      background: index === 0 ? 'linear-gradient(135deg, #fff3cd 0%, #fff8e1 100%)' : '#f8f9fa',
                      borderRadius,
                      marginBottom: '10px',
                      border: index === 0 ? `2px solid ${colors.warning}` : `1px solid ${colors.border}`
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <div style={{ 
                        fontSize: '32px',
                        fontWeight: 'bold',
                        color: index === 0 ? colors.warning : colors.textSecondary,
                        minWidth: '40px',
                        textAlign: 'center'
                      }}>
                        {`${index + 1}º`}
                      </div>
                      <div style={{ fontSize: '32px' }}>
                        <MonoIcon name={member.avatar} size={20} />
                      </div>
                      <div>
                        <div style={{ fontSize: '18px', fontWeight: '600', color: colors.textMain }}>{member.name}</div>
                        <div style={{ fontSize: '14px', color: colors.textSecondary }}>
                          {member.sales} vendas • {member.leads} leads • {member.conversionRate}% conversão
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ 
                        fontSize: '28px', 
                        fontWeight: 'bold', 
                        color: index === 0 ? colors.warning : '#0099FF' 
                      }}>
                        {member.sales}
                      </div>
                      <div style={{ fontSize: '13px', color: colors.textSecondary }}>vendas</div>
                    </div>
                  </div>
                ))}
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #0099FF 0%, #0066CC 100%)',
              padding: spacing.lg,
              borderRadius: '16px',
              color: colors.surface,
              textAlign: 'center',
              boxShadow: '0 4px 12px rgba(0,153,255,0.3)'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '15px' }}>
                <MonoIcon name="star" size={28} />
              </div>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '24px' }}>Parabéns, {teamMetrics.topPerformer.name}!</h3>
              <p style={{ margin: 0, opacity: 0.9 }}>
                Você é o destaque do mês com {teamMetrics.topPerformer.sales} vendas realizadas!
              </p>
            </div>
          </div>
        )}

        {activeTab === 'treinamento' && (
          <div style={{ display: 'grid', gap: '20px' }}>
            <div style={{ 
              background: colors.surface, 
              padding: spacing.md, 
              borderRadius: '16px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}>
              <h2 style={{ margin: '0 0 16px 0', color: colors.textMain, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="bot" size={16} />
                Treinamento Assistido por IA
              </h2>
              <p style={{ margin: '0 0 20px 0', color: '#555' }}>Geramos roteiro consultivo, respostas a objeções e próxima ação. Nada de dados sensíveis: use cenários fictícios.</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={{ fontWeight: 600, color: colors.textMain }}>Status do lead</label>
                  <select
                    value={coachForm.leadStatus}
                    onChange={(e) => setCoachForm({ ...coachForm, leadStatus: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius, border: `2px solid ${colors.border}`, marginTop: '6px' }}
                  >
                    <option value="novo">Novo</option>
                    <option value="qualificando">Qualificando</option>
                    <option value="proposta">Proposta</option>
                    <option value="followup">Follow-up</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontWeight: 600, color: colors.textMain }}>Canal</label>
                  <select
                    value={coachForm.channel}
                    onChange={(e) => setCoachForm({ ...coachForm, channel: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius, border: `2px solid ${colors.border}`, marginTop: '6px' }}
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="ligacao">Ligação</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontWeight: 600, color: colors.textMain }}>Objeção principal</label>
                  <select
                    value={coachForm.objection}
                    onChange={(e) => setCoachForm({ ...coachForm, objection: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius, border: `2px solid ${colors.border}`, marginTop: '6px' }}
                  >
                    <option value="avaliando">Avaliando opções</option>
                    <option value="preco">Preço</option>
                    <option value="tempo">Tempo/agenda</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontWeight: 600, color: colors.textMain }}>Tom</label>
                  <select
                    value={coachForm.tone}
                    onChange={(e) => setCoachForm({ ...coachForm, tone: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius, border: `2px solid ${colors.border}`, marginTop: '6px' }}
                  >
                    <option value="consultivo">Consultivo</option>
                    <option value="direto">Direto</option>
                  </select>
                </div>
              </div>

              {coachError && (
                <div style={{ background: '#fee', color: colors.error, padding: '12px 14px', borderRadius, marginBottom: '12px' }}>
                  {coachError}
                </div>
              )}

              <button
                onClick={requestCoach}
                disabled={coachLoading}
                style={{
                  padding: '14px 18px',
                  background: coachLoading ? '#ccc' : 'linear-gradient(135deg, #0099FF 0%, #0066CC 100%)',
                  color: colors.surface,
                  border: 'none',
                  borderRadius,
                  cursor: coachLoading ? 'not-allowed' : 'pointer',
                  fontSize: '16px',
                  fontWeight: '700',
                  width: '100%',
                  boxShadow: '0 4px 12px rgba(0,153,255,0.3)'
                }}
              >
                {coachLoading ? 'Gerando roteiro...' : 'Gerar roteiro com IA'}
              </button>
            </div>

            {coachResult && (
              <div style={{ 
                background: colors.surface, 
                padding: spacing.md, 
                borderRadius: '16px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                display: 'grid',
                gap: '16px'
              }}>
                <h3 style={{ margin: 0, color: colors.textMain }}>📜 Script sugerido</h3>
                <div style={{ display: 'grid', gap: '10px' }}>
                  {coachResult.script && Object.entries(coachResult.script).map(([key, value]) => (
                    <div key={key} style={{ padding: '12px', background: '#f8f9fa', borderRadius, border: `1px solid ${colors.border}` }}>
                      <strong style={{ display: 'block', marginBottom: '6px', textTransform: 'capitalize' }}>{key}</strong>
                      <span>{value}</span>
                    </div>
                  ))}
                </div>

                <div style={{ padding: '12px', background: '#e8f5e9', borderRadius, border: '1px solid #c8e6c9' }}>
                  <strong style={{ display: 'block', marginBottom: '6px' }}>Resposta à objeção</strong>
                  <span>{coachResult.objeção}</span>
                </div>

                <div style={{ padding: '12px', background: '#e3f2fd', borderRadius, border: '1px solid #bbdefb' }}>
                  <strong style={{ display: 'block', marginBottom: '6px' }}>Dicas para o canal</strong>
                  <span>{coachResult.canais}</span>
                </div>

                <div style={{ padding: '12px', background: '#fff3cd', borderRadius, border: '1px solid #ffeeba' }}>
                  <strong style={{ display: 'block', marginBottom: '6px' }}>Próxima ação</strong>
                  <span>{coachResult.proximaAcao}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal de Criar Evento */}
      {showEventModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: spacing.md
        }}>
          <div style={{
            background: colors.surface,
            padding: spacing.lg,
            borderRadius: '20px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ margin: '0 0 25px 0', color: colors.textMain, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="calendar" size={16} />
              Criar Novo Evento
            </h2>
            
            <form onSubmit={handleCreateEvent}>
              <input
                type="text"
                placeholder="Título do Evento"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '15px',
                  border: `2px solid ${colors.border}`,
                  borderRadius,
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                <input
                  type="date"
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  required
                  style={{
                    padding: '12px',
                    border: `2px solid ${colors.border}`,
                    borderRadius,
                    fontSize: '16px'
                  }}
                />
                <input
                  type="time"
                  value={newEvent.time}
                  onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                  required
                  style={{
                    padding: '12px',
                    border: `2px solid ${colors.border}`,
                    borderRadius,
                    fontSize: '16px'
                  }}
                />
              </div>

              <select
                value={newEvent.type}
                onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '15px',
                  border: `2px solid ${colors.border}`,
                  borderRadius,
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
              >
                <option value="meeting">Reunião</option>
                <option value="visit">Visita</option>
                <option value="training">Treinamento</option>
                <option value="deadline">Prazo</option>
                <option value="other">Outro</option>
              </select>

              <input
                type="text"
                placeholder="Local (opcional)"
                value={newEvent.location}
                onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '15px',
                  border: `2px solid ${colors.border}`,
                  borderRadius,
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
              />

              <textarea
                placeholder="Descrição do evento"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                rows="3"
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '15px',
                  border: `2px solid ${colors.border}`,
                  borderRadius,
                  fontSize: '16px',
                  boxSizing: 'border-box',
                  resize: 'vertical'
                }}
              />

              <div style={{ marginBottom: spacing.md }}>
                <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', color: colors.textMain }}>
                  Atribuir para:
                </label>
                <div style={{ display: 'grid', gap: '10px' }}>
                  {teamData.members.map(member => (
                    <label 
                      key={member.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px',
                        background: newEvent.assignedTo.includes(member.id) ? '#e3f2fd' : '#f8f9fa',
                        borderRadius,
                        cursor: 'pointer',
                        border: newEvent.assignedTo.includes(member.id) ? '2px solid #0099FF' : `2px solid ${colors.border}`
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={newEvent.assignedTo.includes(member.id)}
                        onChange={() => handleToggleMember(member.id)}
                        style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                      />
                      <span style={{ fontSize: '24px' }}>{member.avatar}</span>
                      <span style={{ fontSize: '16px', color: colors.textMain }}>{member.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '15px',
                    background: 'linear-gradient(135deg, #0099FF 0%, #0066CC 100%)',
                    color: colors.surface,
                    border: 'none',
                    borderRadius,
                    cursor: 'pointer',
                    fontSize: '16px',
                    fontWeight: '600'
                  }}
                >
                  ✓ Criar Evento
                </button>
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  style={{
                    flex: 1,
                    padding: '15px',
                    background: colors.border,
                    color: colors.textMain,
                    border: 'none',
                    borderRadius,
                    cursor: 'pointer',
                    fontSize: '16px',
                    fontWeight: '600'
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Adicionar Membros */}
      {showAddMemberModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: spacing.md
        }}>
          <div style={{
            background: colors.surface,
            padding: spacing.lg,
            borderRadius: '20px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ margin: '0 0 25px 0', color: colors.textMain, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="team" size={16} />
              Adicionar Novo Membro
            </h2>

            {error && (
              <div style={{
                background: '#fee',
                color: colors.error,
                padding: '12px 15px',
                borderRadius,
                marginBottom: '15px',
                fontSize: '14px'
              }}>
                {error}
              </div>
            )}

            <input
              type="text"
              placeholder="Buscar por nome ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                marginBottom: '15px',
                border: `2px solid ${colors.border}`,
                borderRadius,
                fontSize: '16px',
                boxSizing: 'border-box'
              }}
            />

            {selectedMembersToAdd.length > 0 && (
              <div style={{
                background: '#e3f2fd',
                padding: '12px 15px',
                borderRadius,
                fontSize: '14px',
                fontWeight: '600',
                color: '#0099FF',
                marginBottom: '15px'
              }}>
                {selectedMembersToAdd.length} membro(s) selecionado(s)
              </div>
            )}

            <div style={{
              border: `2px solid ${colors.border}`,
              borderRadius,
              maxHeight: '300px',
              overflowY: 'auto',
              marginBottom: spacing.md
            }}>
              {filteredUsers.length > 0 ? (
                filteredUsers.map(user => (
                  <label
                    key={user._id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '15px',
                      background: selectedMembersToAdd.includes(user._id) ? '#e3f2fd' : '#f8f9fa',
                      borderBottom: `1px solid ${colors.border}`,
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedMembersToAdd.includes(user._id)}
                      onChange={() => {
                        setSelectedMembersToAdd(prev =>
                          prev.includes(user._id)
                            ? prev.filter(id => id !== user._id)
                            : [...prev, user._id]
                        );
                      }}
                      style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#0099FF' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: colors.textMain }}>{user.name}</div>
                      <div style={{ fontSize: '12px', color: colors.textSecondary }}>{user.email}</div>
                      <div style={{ fontSize: '11px', color: colors.textTertiary }}>
                        {user.role === 'corretor' ? 'Corretor' : 'Gerente'}
                        {user.cpf && ` • ${user.cpf}`}
                      </div>
                    </div>
                  </label>
                ))
              ) : (
                <div style={{
                  padding: '40px 20px',
                  textAlign: 'center',
                  color: colors.textTertiary
                }}>
                  <div style={{ fontSize: '48px', marginBottom: '10px' }}>😕</div>
                  <p>Nenhum usuário disponível</p>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleAddMembers}
                disabled={selectedMembersToAdd.length === 0 || loading}
                style={{
                  flex: 1,
                  padding: '15px',
                  background: selectedMembersToAdd.length === 0 ? '#ccc' : `linear-gradient(135deg, ${colors.success} 0%, #229954 100%)`,
                  color: colors.surface,
                  border: 'none',
                  borderRadius,
                  cursor: selectedMembersToAdd.length === 0 ? 'not-allowed' : 'pointer',
                  fontSize: '16px',
                  fontWeight: '600'
                }}
              >
                {loading ? '⏳ Adicionando...' : '✓ Adicionar Membro(s)'}
              </button>
              <button
                onClick={() => {
                  setShowAddMemberModal(false);
                  setSelectedMembersToAdd([]);
                  setSearchTerm('');
                  setError('');
                }}
                style={{
                  flex: 1,
                  padding: '15px',
                  background: colors.border,
                  color: colors.textMain,
                  border: 'none',
                  borderRadius,
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600'
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamManagementScreen;

