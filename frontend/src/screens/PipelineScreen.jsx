import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../config/api.config';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const PipelineScreen = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draggedClient, setDraggedClient] = useState(null);
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const stages = [
    { id: 'Novo', name: 'Novos Leads', color: '#3b82f6', icon: 'star' },
    { id: 'Qualificação', name: 'Qualificação', color: '#8b5cf6', icon: 'search' },
    { id: 'Visita', name: 'Visitas', color: '#f59e0b', icon: 'home' },
    { id: 'Proposta', name: 'Propostas', color: '#10b981', icon: 'file' },
    { id: 'Negociação', name: 'Negociação', color: '#ef4444', icon: 'handshake' },
    { id: 'Ganho', name: 'Ganhos', color: '#22c55e', icon: 'check' },
    { id: 'Perdido', name: 'Perdidos', color: '#64748b', icon: 'error' }
  ];

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const { data } = await api.get('/clients');
      setClients(data.clients || []);
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (e, client) => {
    setDraggedClient(client);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, newStage) => {
    e.preventDefault();
    if (!draggedClient) return;

    try {
      await api.put(`/clients/${draggedClient._id}`, {
        status: newStage
      });

      setClients(clients.map(c => 
        c._id === draggedClient._id ? { ...c, status: newStage } : c
      ));

      setDraggedClient(null);
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      alert('Erro ao mover cliente');
    }
  };

  const getClientsByStage = (stageId) => {
    return clients.filter(c => {
      const matchesStage = c.status === stageId;
      const matchesPriority = filterPriority === 'all' || c.priority === filterPriority;
      const matchesSearch = !searchTerm || 
        c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStage && matchesPriority && matchesSearch;
    });
  };

  const getStageValue = (stageId) => {
    const stageClients = getClientsByStage(stageId);
    return stageClients.reduce((sum, c) => sum + (c.budget || 0), 0);
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: '#ef4444',
      medium: '#f59e0b',
      low: '#10b981'
    };
    return colors[priority] || '#64748b';
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const totalPipelineValue = clients.reduce((sum, c) => sum + (c.budget || 0), 0);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8f9fa 0%, #e8eef3 100%)' }}>
      {/* Header */}
      <header style={{
        background: `linear-gradient(135deg, ${colors.primary} 0%, #1a4d8f 50%, ${colors.primary} 100%)`,
        color: colors.surface,
        padding: '15px 20px',
        boxShadow: '0 4px 12px rgba(26, 77, 143, 0.3)'
      }}>
        <div style={{ maxWidth: '1800px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
              <MonoIcon name="chart" size={18} />
              Pipeline de Vendas
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: 0, fontSize: '12px', opacity: 0.9 }}>Valor Total do Pipeline</p>
              <p style={{ margin: 0, fontSize: '20px', fontWeight: '700' }}>{formatCurrency(totalPipelineValue)}</p>
            </div>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: '1800px', margin: '0 auto', padding: spacing.md }}>
        {/* Filtros */}
        <div style={{
          background: colors.surface,
          padding: spacing.md,
          borderRadius,
          marginBottom: spacing.md,
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          display: 'flex',
          gap: '15px',
          flexWrap: 'wrap'
        }}>
          <input
            type="text"
            placeholder="Buscar cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              minWidth: '250px',
              padding: '10px 15px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            style={{
              padding: '10px 15px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            <option value="all">Todas as prioridades</option>
            <option value="high">Alta</option>
            <option value="medium">Média</option>
            <option value="low">Baixa</option>
          </select>
        </div>

        {/* Pipeline Kanban */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '15px',
          overflowX: 'auto',
          paddingBottom: '20px'
        }}>
          {stages.map(stage => {
            const stageClients = getClientsByStage(stage.id);
            const stageValue = getStageValue(stage.id);

            return (
              <div
                key={stage.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, stage.id)}
                style={{
                  background: colors.surface,
                  borderRadius,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  minHeight: '500px',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                {/* Stage Header */}
                <div style={{
                  background: stage.color,
                  color: colors.surface,
                  padding: '15px',
                  borderRadius: '12px 12px 0 0',
                  fontWeight: '700'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '16px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <MonoIcon name={stage.icon} size={14} />
                      {stage.name}
                    </span>
                    <span style={{
                      background: 'rgba(255,255,255,0.3)',
                      padding: '4px 10px',
                      borderRadius,
                      fontSize: '13px'
                    }}>
                      {stageClients.length}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.95 }}>
                    {formatCurrency(stageValue)}
                  </div>
                </div>

                {/* Cards */}
                <div style={{
                  padding: '10px',
                  flex: 1,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  {stageClients.length === 0 ? (
                    <div style={{
                      padding: spacing.md,
                      textAlign: 'center',
                      color: colors.textTertiary,
                      fontSize: '13px'
                    }}>
                      Nenhum cliente nesta etapa
                    </div>
                  ) : (
                    stageClients.map(client => (
                      <div
                        key={client._id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, client)}
                        onClick={() => navigate(`/clients/${client._id}`)}
                        style={{
                          background: '#f8f9fa',
                          padding: '12px',
                          borderRadius,
                          cursor: 'grab',
                          border: `2px solid ${colors.border}`,
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = stage.color;
                          e.currentTarget.style.boxShadow = `0 4px 12px ${stage.color}30`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = colors.border;
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: '8px'
                        }}>
                          <span style={{
                            fontWeight: '700',
                            fontSize: '14px',
                            color: colors.textMain
                          }}>
                            {client.name || 'Cliente'}
                          </span>
                          {client.priority && (
                            <span style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              background: getPriorityColor(client.priority)
                            }} />
                          )}
                        </div>

                        {client.email && (
                          <p style={{
                            margin: '0 0 4px 0',
                            fontSize: '12px',
                            color: colors.textSecondary
                          }}>
                            Email: {client.email}
                          </p>
                        )}

                        {client.phone && (
                          <p style={{
                            margin: '0 0 4px 0',
                            fontSize: '12px',
                            color: colors.textSecondary
                          }}>
                            Telefone: {client.phone}
                          </p>
                        )}

                        {client.budget > 0 && (
                          <p style={{
                            margin: '8px 0 0 0',
                            fontSize: '13px',
                            fontWeight: '700',
                            color: stage.color
                          }}>
                            {formatCurrency(client.budget)}
                          </p>
                        )}

                        {client.neighborhoods && Array.isArray(client.neighborhoods) && client.neighborhoods.length > 0 && (
                          <div style={{
                            marginTop: '8px',
                            display: 'flex',
                            gap: '4px',
                            flexWrap: 'wrap'
                          }}>
                            {client.neighborhoods.slice(0, 2).map((n, i) => (
                              <span key={i} style={{
                                fontSize: '10px',
                                background: colors.border,
                                padding: '2px 6px',
                                borderRadius: '4px',
                                color: '#555'
                              }}>
                                {n}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default PipelineScreen;

