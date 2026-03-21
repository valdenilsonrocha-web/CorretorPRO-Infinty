import React, { useState } from 'react';
import { Card, FAB, BottomNavigation, Checkbox, Badge } from '../components/ui';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

/**
 * Tela "Meu Dia" (Dashboard)
 * - Header: Saudação e resumo de KPIs em cards horizontais
 * - Lista de Tarefas: Cards verticais com checkbox, título, cliente e horário
 * - FAB: Botão circular azul com "+"
 * - Bottom Navigation: 4 itens
 */
const MeuDiaScreen = () => {
  const [tasks, setTasks] = useState([
    {
      id: 1,
      completed: false,
      title: 'Visita ao Empreendimento Vista Verde',
      client: 'João Silva',
      time: '10:00',
    },
    {
      id: 2,
      completed: false,
      title: 'Follow-up proposta apartamento 302',
      client: 'Maria Santos',
      time: '14:30',
    },
    {
      id: 3,
      completed: true,
      title: 'Apresentar documentação financiamento',
      client: 'Carlos Oliveira',
      time: '09:00',
    },
  ]);

  const [activeTab, setActiveTab] = useState(0);

  const kpis = [
    { label: 'Visitas Hoje', value: '3', icon: 'location' },
    { label: 'Propostas Ativas', value: '7', icon: 'clipboard' },
    { label: 'Meta Mensal', value: '65%', icon: 'target' },
    { label: 'Novos Leads', value: '12', icon: 'star' },
  ];

  const navItems = [
    { icon: <MonoIcon name="home" size={18} />, label: 'Início' },
    { icon: <MonoIcon name="team" size={18} />, label: 'Clientes' },
    { icon: <MonoIcon name="building" size={18} />, label: 'Imóveis' },
    { icon: <MonoIcon name="user" size={18} />, label: 'Perfil' },
  ];

  const handleToggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header com Saudação */}
      <header className="bg-primary text-colors.surface p-4">
        <h1 className="text-2xl font-bold mb-1" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          Olá, Corretor!
          <MonoIcon name="wave" size={18} />
        </h1>
        <p className="text-sm opacity-90">Terça-feira, 28 de Janeiro de 2026</p>
      </header>

      {/* KPIs em Cards Horizontais */}
      <div className="px-4 py-3 overflow-x-auto">
        <div className="flex gap-3 min-w-max">
          {kpis.map((kpi, index) => (
            <Card key={index} padding="sm" className="min-w-[140px]">
              <div className="flex items-center gap-2 mb-1">
                <MonoIcon name={kpi.icon} size={20} />
                <span className="text-2xl font-bold text-text-main">{kpi.value}</span>
              </div>
              <p className="text-xs text-text-secondary">{kpi.label}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Lista de Tarefas */}
      <div className="px-4 py-2">
        <h2 className="text-lg font-semibold text-text-main mb-3">
          Suas Tarefas de Hoje
        </h2>
        
        <div className="space-y-3">
          {tasks.map((task) => (
            <Card 
              key={task.id} 
              padding="md" 
              hover
              className={task.completed ? 'opacity-60' : ''}
            >
              <div className="flex items-start gap-3">
                {/* Checkbox à esquerda */}
                <div className="pt-1">
                  <Checkbox 
                    checked={task.completed}
                    onChange={() => handleToggleTask(task.id)}
                  />
                </div>
                
                {/* Conteúdo */}
                <div className="flex-1">
                  <h3 className={`font-semibold text-text-main mb-1 ${task.completed ? 'line-through' : ''}`}>
                    {task.title}
                  </h3>
                  <p className="text-sm text-text-secondary mb-2">
                    Cliente: {task.client}
                  </p>
                  <Badge variant="primary">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <MonoIcon name="clock" size={14} />
                      {task.time}
                    </span>
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* FAB (Floating Action Button) */}
      <FAB 
        icon={<span className="text-3xl">+</span>}
        onClick={() => alert('Adicionar nova tarefa')}
      />

      {/* Bottom Navigation */}
      <BottomNavigation 
        items={navItems}
        activeIndex={activeTab}
        onItemClick={setActiveTab}
      />
    </div>
  );
};

export default MeuDiaScreen;
