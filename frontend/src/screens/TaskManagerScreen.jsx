import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';

const TaskManagerScreen = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all'); // all, pending, completed, overdue
  const [priority, setPriority] = useState('all'); // all, alta, media, baixa
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    dueDate: '',
    dueTime: '09:00',
    priority: 'media',
    type: 'followup', // followup, call, meeting, visit, document, email
    clientId: '',
    clientName: '',
    reminder: 30, // minutos antes
    recurring: 'none', // none, daily, weekly, monthly
    notes: ''
  });

  useEffect(() => {
    loadTasks();
    loadClients();
  }, []);

  const loadTasks = () => {
    // Mock data - integrar com API
    const mockTasks = [
      {
        id: 1,
        title: 'Follow-up Cliente Jo?o Silva',
        description: 'Cliente demonstrou interesse em apartamento no Centro',
        dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        dueTime: '14:00',
        priority: 'alta',
        type: 'call',
        clientId: 'c1',
        clientName: 'Jo?o Silva',
        status: 'pending',
        reminder: 30,
        recurring: 'none',
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        title: 'Enviar documenta??o MCMV',
        description: 'Cliente solicitou documentos para financiamento',
        dueDate: new Date().toISOString().split('T')[0],
        dueTime: '16:30',
        priority: 'alta',
        type: 'document',
        clientId: 'c2',
        clientName: 'Maria Santos',
        status: 'pending',
        reminder: 60,
        recurring: 'none',
        createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 3,
        title: 'Visita ao im?vel - Rua das Flores',
        description: 'Agendar visita com cliente interessado',
        dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
        dueTime: '10:00',
        priority: 'media',
        type: 'visit',
        clientId: 'c3',
        clientName: 'Carlos Oliveira',
        status: 'pending',
        reminder: 120,
        recurring: 'none',
        createdAt: new Date(Date.now() - 172800000).toISOString()
      },
      {
        id: 4,
        title: 'Reuni?o de alinhamento - Construtora XYZ',
        description: 'Discutir novos lan?amentos',
        dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
        dueTime: '11:00',
        priority: 'media',
        type: 'meeting',
        clientId: '',
        clientName: '',
        status: 'completed',
        reminder: 30,
        recurring: 'weekly',
        createdAt: new Date(Date.now() - 604800000).toISOString()
      }
    ];
    setTasks(mockTasks);
  };

  const loadClients = () => {
    // Integrar com API de clientes
  };

  const filteredTasks = tasks.filter(task => {
    // Filtro de status
    if (filter === 'pending' && task.status !== 'pending') return false;
    if (filter === 'completed' && task.status !== 'completed') return false;
    if (filter === 'overdue') {
      const now = new Date();
      const taskDate = new Date(`${task.dueDate}T${task.dueTime}`);
      if (task.status === 'completed' || taskDate > now) return false;
    }

    // Filtro de prioridade
    if (priority !== 'all' && task.priority !== priority) return false;

    return true;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    const priorityOrder = { alta: 0, media: 1, baixa: 2 };
    const dateA = new Date(`${a.dueDate}T${a.dueTime}`);
    const dateB = new Date(`${b.dueDate}T${b.dueTime}`);
    
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return dateA - dateB;
  });

  const handleAddTask = () => {
    const task = {
      ...newTask,
      id: Date.now(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    setTasks([...tasks, task]);
    setShowModal(false);
    resetForm();
  };

  const resetForm = () => {
    setNewTask({
      title: '',
      description: '',
      dueDate: '',
      dueTime: '09:00',
      priority: 'media',
      type: 'followup',
      clientId: '',
      clientName: '',
      reminder: 30,
      recurring: 'none',
      notes: ''
    });
  };

  const toggleTaskStatus = (taskId) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, status: task.status === 'completed' ? 'pending' : 'completed' }
        : task
    ));
  };

  const deleteTask = (taskId) => {
    if (confirm('Deseja realmente excluir esta tarefa?')) {
      setTasks(tasks.filter(task => task.id !== taskId));
    }
  };

  const getTypeIcon = (type) => {
    const icons = {
      followup: '??',
      call: '??',
      meeting: '??',
      visit: '??',
      document: '??',
      email: '??'
    };
    return icons[type] || '??';
  };

  const getPriorityColor = (priority) => {
    const priorityColors = {
      alta: colors.error,
      media: colors.warning,
      baixa: colors.primary
    };
    return priorityColors[priority] || '#95a5a6';
  };

  const isOverdue = (task) => {
    if (task.status === 'completed') return false;
    const now = new Date();
    const taskDate = new Date(`${task.dueDate}T${task.dueTime}`);
    return taskDate < now;
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return 'Hoje';
    if (date.toDateString() === tomorrow.toDateString()) return 'Amanh?';
    
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  };

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    overdue: tasks.filter(t => isOverdue(t)).length,
    today: tasks.filter(t => t.dueDate === new Date().toISOString().split('T')[0] && t.status === 'pending').length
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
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
                ?
              </button>
              <div>
                <h1 style={{ margin: 0, color: colors.surface, fontSize: '32px', fontWeight: '800' }}>
                  ? Tarefas & Follow-ups
                </h1>
                <p style={{ margin: '8px 0 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '16px' }}>
                  Gerencie suas atividades e nunca perca um compromisso
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowModal(true)}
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
              ? Nova Tarefa
            </button>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              padding: spacing.md,
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <div style={{ fontSize: '32px', fontWeight: '800', color: colors.surface, marginBottom: '4px' }}>
                {stats.total}
              </div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>Total de Tarefas</div>
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              padding: spacing.md,
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <div style={{ fontSize: '32px', fontWeight: '800', color: colors.primary, marginBottom: '4px' }}>
                {stats.today}
              </div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>Para Hoje</div>
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              padding: spacing.md,
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <div style={{ fontSize: '32px', fontWeight: '800', color: colors.warning, marginBottom: '4px' }}>
                {stats.pending}
              </div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>Pendentes</div>
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              padding: spacing.md,
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <div style={{ fontSize: '32px', fontWeight: '800', color: colors.error, marginBottom: '4px' }}>
                {stats.overdue}
              </div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>Atrasadas</div>
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              padding: spacing.md,
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <div style={{ fontSize: '32px', fontWeight: '800', color: '#2ecc71', marginBottom: '4px' }}>
                {stats.completed}
              </div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>Conclu?das</div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px 40px 24px' }}>
        {/* Filters */}
        <div style={{
          background: colors.surface,
          borderRadius: '20px',
          padding: spacing.md,
          marginBottom: '24px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
        }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                Status
              </label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                style={{
                  padding: '12px 16px',
                  borderRadius,
                  border: `2px solid ${colors.border}`,
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                <option value="all">Todas</option>
                <option value="pending">Pendentes</option>
                <option value="completed">Conclu?das</option>
                <option value="overdue">Atrasadas</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                Prioridade
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={{
                  padding: '12px 16px',
                  borderRadius,
                  border: `2px solid ${colors.border}`,
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                <option value="all">Todas</option>
                <option value="alta">Alta</option>
                <option value="media">M?dia</option>
                <option value="baixa">Baixa</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tasks List */}
        <div style={{ display: 'grid', gap: '16px' }}>
          {sortedTasks.length === 0 ? (
            <div style={{
              background: colors.surface,
              borderRadius: '20px',
              padding: '60px',
              textAlign: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
            }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>??</div>
              <h3 style={{ color: '#2c3e50', marginBottom: '8px' }}>Nenhuma tarefa encontrada</h3>
              <p style={{ color: '#7f8c8d' }}>Crie sua primeira tarefa para come?ar a organizar seu trabalho</p>
            </div>
          ) : (
            sortedTasks.map(task => (
              <div
                key={task.id}
                style={{
                  background: colors.surface,
                  borderRadius: '20px',
                  padding: spacing.md,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  border: `3px solid ${isOverdue(task) ? colors.error : task.status === 'completed' ? '#2ecc71' : 'transparent'}`,
                  transition: 'all 0.3s ease',
                  opacity: task.status === 'completed' ? 0.7 : 1
                }}
              >
                <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleTaskStatus(task.id)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: `3px solid ${getPriorityColor(task.priority)}`,
                      background: task.status === 'completed' ? getPriorityColor(task.priority) : colors.surface,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: colors.surface,
                      fontSize: '18px',
                      flexShrink: 0,
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {task.status === 'completed' && '?'}
                  </button>

                  {/* Task Content */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '24px' }}>{getTypeIcon(task.type)}</span>
                      <h3 style={{
                        margin: 0,
                        color: '#2c3e50',
                        fontSize: '18px',
                        fontWeight: '700',
                        textDecoration: task.status === 'completed' ? 'line-through' : 'none'
                      }}>
                        {task.title}
                      </h3>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius,
                        background: getPriorityColor(task.priority),
                        color: colors.surface,
                        fontSize: '12px',
                        fontWeight: '700',
                        textTransform: 'uppercase'
                      }}>
                        {task.priority}
                      </span>
                      {isOverdue(task) && (
                        <span style={{
                          padding: '4px 12px',
                          borderRadius,
                          background: colors.error,
                          color: colors.surface,
                          fontSize: '12px',
                          fontWeight: '700'
                        }}>
                          ?? ATRASADO
                        </span>
                      )}
                      {task.recurring !== 'none' && (
                        <span style={{
                          padding: '4px 12px',
                          borderRadius,
                          background: '#9b59b6',
                          color: colors.surface,
                          fontSize: '12px',
                          fontWeight: '700'
                        }}>
                          ?? Recorrente
                        </span>
                      )}
                    </div>

                    <p style={{
                      margin: '8px 0',
                      color: '#7f8c8d',
                      fontSize: '14px',
                      lineHeight: '1.6'
                    }}>
                      {task.description}
                    </p>

                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '12px' }}>
                      <span style={{ color: '#95a5a6', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        ?? {formatDate(task.dueDate)} ?s {task.dueTime}
                      </span>
                      {task.clientName && (
                        <span style={{ color: '#95a5a6', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          ?? {task.clientName}
                        </span>
                      )}
                      {task.reminder > 0 && (
                        <span style={{ color: '#95a5a6', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          ?? {task.reminder} min antes
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <button
                    onClick={() => deleteTask(task.id)}
                    style={{
                      background: colors.error,
                      border: 'none',
                      borderRadius,
                      padding: '10px 16px',
                      cursor: 'pointer',
                      color: colors.surface,
                      fontSize: '14px',
                      fontWeight: '600',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    ???
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal - Nova Tarefa */}
      {showModal && (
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
              ? Nova Tarefa
            </h2>

            <div style={{ display: 'grid', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                  T?tulo *
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Ex: Follow-up com cliente"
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
                  Descri??o
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Detalhes da tarefa..."
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius,
                    border: `2px solid ${colors.border}`,
                    fontSize: '16px',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                    Data *
                  </label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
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
                    Hor?rio *
                  </label>
                  <input
                    type="time"
                    value={newTask.dueTime}
                    onChange={(e) => setNewTask({ ...newTask, dueTime: e.target.value })}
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                    Tipo
                  </label>
                  <select
                    value={newTask.type}
                    onChange={(e) => setNewTask({ ...newTask, type: e.target.value })}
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
                    <option value="followup">?? Follow-up</option>
                    <option value="call">?? Liga??o</option>
                    <option value="meeting">?? Reuni?o</option>
                    <option value="visit">?? Visita</option>
                    <option value="document">?? Documento</option>
                    <option value="email">?? E-mail</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                    Prioridade
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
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
                    <option value="alta">?? Alta</option>
                    <option value="media">?? M?dia</option>
                    <option value="baixa">?? Baixa</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                    Lembrete (min antes)
                  </label>
                  <input
                    type="number"
                    value={newTask.reminder}
                    onChange={(e) => setNewTask({ ...newTask, reminder: parseInt(e.target.value) })}
                    min="0"
                    step="15"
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
                    Recorr?ncia
                  </label>
                  <select
                    value={newTask.recurring}
                    onChange={(e) => setNewTask({ ...newTask, recurring: e.target.value })}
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
                    <option value="none">N?o repetir</option>
                    <option value="daily">Diariamente</option>
                    <option value="weekly">Semanalmente</option>
                    <option value="monthly">Mensalmente</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: '600' }}>
                  Cliente (opcional)
                </label>
                <input
                  type="text"
                  value={newTask.clientName}
                  onChange={(e) => setNewTask({ ...newTask, clientName: e.target.value })}
                  placeholder="Nome do cliente"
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
                onClick={() => setShowModal(false)}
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
                onClick={handleAddTask}
                disabled={!newTask.title || !newTask.dueDate}
                style={{
                  flex: 1,
                  padding: spacing.sm,
                  borderRadius,
                  border: 'none',
                  background: newTask.title && newTask.dueDate
                    ? `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`
                    : '#bdc3c7',
                  cursor: newTask.title && newTask.dueDate ? 'pointer' : 'not-allowed',
                  fontSize: '16px',
                  fontWeight: '700',
                  color: colors.surface,
                  boxShadow: newTask.title && newTask.dueDate ? '0 6px 20px rgba(46, 204, 113, 0.4)' : 'none',
                  transition: 'all 0.3s ease'
                }}
              >
                Criar Tarefa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskManagerScreen;

