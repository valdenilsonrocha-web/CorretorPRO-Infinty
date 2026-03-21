import React, { useState, useMemo } from 'react';
import { Card, Button, BottomNavigation } from '../components/ui';
import MonoIcon from '../components/MonoIcon';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';

/**
 * Tela "Coach de IA"
 * Layout de "Feed" com 3 seções principais em cards grandes:
 * - Card Cenário: Ícone de lâmpada azul, título e descrição do problema
 * - Card Ação: Borda lateral verde, ícone de check, instrução direta
 * - Card Análise: Fundo levemente azulado, ícone de cérebro, texto explicativo
 */
const CoachIAScreen = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [feedback, setFeedback] = useState({});
  const [pdcaPlan, setPdcaPlan] = useState('Aumentar conversão em 10% nas próximas 3 semanas focando leads com score acima de 75.');
  const [pdcaStatus, setPdcaStatus] = useState({ do: false, check: false, act: false });

  const navItems = [
    { icon: <MonoIcon name="home" size={20} />, label: 'Início' },
    { icon: <MonoIcon name="team" size={20} />, label: 'Clientes' },
    { icon: <MonoIcon name="building" size={20} />, label: 'Imóveis' },
    { icon: <MonoIcon name="user" size={20} />, label: 'Perfil' },
  ];

  const insights = [
    {
      tipo: 'cenario',
      titulo: 'Cliente Inativo: Maria Santos',
      descricao: 'Sem interação há 15 dias. Última visita foi ao apartamento 302 no Vista Verde.',
      icon: 'info',
    },
    {
      tipo: 'acao',
      titulo: 'Ação Recomendada',
      descricao: 'Envie uma mensagem personalizada oferecendo novas opções similares ao apartamento que ela visitou. Mencione promoções ativas.',
      icon: 'check',
    },
    {
      tipo: 'analise',
      titulo: 'Análise Preditiva',
      descricao: 'Com base no perfil dela, clientes semelhantes converteram em média 23 dias após a primeira visita. Você ainda está dentro da janela ideal.',
      icon: 'analytics',
    },
    {
      tipo: 'cenario',
      titulo: 'Oportunidade: João Silva',
      descricao: 'Score de engajamento aumentou 40% na última semana. Visitou 3 propriedades.',
      icon: 'info',
    },
    {
      tipo: 'acao',
      titulo: 'Próximo Passo',
      descricao: 'Agende uma reunião presencial para apresentar proposta formal. Cliente demonstra alta intenção de compra.',
      icon: 'check',
    },
    {
      tipo: 'analise',
      titulo: 'Padrão de Comportamento',
      descricao: 'João está na fase de decisão. Clientes com esse perfil respondem melhor a contatos diretos e pessoais.',
      icon: 'analytics',
    },
  ];

  // Estilo por tipo de card
  const getCardStyle = (tipo) => {
    switch (tipo) {
      case 'cenario':
        return 'border-l-4 border-primary bg-surface';
      case 'acao':
        return 'border-l-4 border-success bg-surface';
      case 'analise':
        return 'bg-primary bg-opacity-5 border border-primary border-opacity-20';
      default:
        return '';
    }
  };

  const feedbackStats = useMemo(() => {
    const values = Object.values(feedback);
    const total = values.length;
    const helpful = values.filter((value) => value === 'up').length;
    return {
      total,
      helpful,
      helpfulRate: total ? Math.round((helpful / total) * 100) : 0,
    };
  }, [feedback]);

  const handleFeedback = (index, value) => {
    setFeedback((prev) => ({
      ...prev,
      [index]: prev[index] === value ? undefined : value,
    }));
  };

  const togglePdcaStep = (step) => {
    setPdcaStatus((prev) => ({
      ...prev,
      [step]: !prev[step],
    }));
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="bg-primary text-colors.surface p-4">
        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <MonoIcon name="bot" size={22} />
          Coach de IA
        </h1>
        <p className="text-sm opacity-90">Insights inteligentes para suas vendas</p>
      </header>

      {/* Feed de Insights */}
      <div className="p-4 space-y-4">
        {insights.map((insight, index) => (
          <Card 
            key={index}
            padding="md"
            className={`${getCardStyle(insight.tipo)} shadow-card`}
          >
            {/* Ícone e Título */}
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center">
                <MonoIcon name={insight.icon} size={22} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-text-main text-lg">
                  {insight.titulo}
                </h3>
              </div>
            </div>

            {/* Descrição */}
            <p className="text-text-secondary leading-relaxed mb-4">
              {insight.descricao}
            </p>

            {/* Botões de Ação */}
            <div className="flex gap-2 flex-wrap">
              {insight.tipo === 'acao' && (
                <Button 
                  variant="primary" 
                  size="sm"
                  onClick={() => alert('Executando ação...')}
                >
                  Executar Agora
                </Button>
              )}
              <Button 
                variant="secondary" 
                size="sm"
                onClick={() => alert('Ver detalhes...')}
              >
                Ver Detalhes
              </Button>
              <Button
                variant={feedback[index] === 'up' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => handleFeedback(index, 'up')}
              >
                Útil
              </Button>
              <Button
                variant={feedback[index] === 'down' ? 'danger' : 'secondary'}
                size="sm"
                onClick={() => handleFeedback(index, 'down')}
              >
                Não útil
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Card de Estatísticas */}
      <div className="px-4 pb-4">
        <Card padding="md" className="bg-primary text-colors.surface">
          <h3 className="font-semibold text-lg mb-3">Resumo de IA</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-3xl font-bold">8</p>
              <p className="text-sm opacity-90">Insights Ativos</p>
            </div>
            <div>
              <p className="text-3xl font-bold">92%</p>
              <p className="text-sm opacity-90">Taxa de Acerto</p>
            </div>
            <div>
              <p className="text-3xl font-bold">5</p>
              <p className="text-sm opacity-90">Ações Pendentes</p>
            </div>
            <div>
              <p className="text-3xl font-bold">12</p>
              <p className="text-sm opacity-90">Leads Quentes</p>
            </div>
          </div>
        </Card>
      </div>

      {/* PDCA da IA */}
      <div className="px-4 pb-6">
        <Card padding="md" className="bg-surface">
          <div className="flex items-center gap-2 mb-3">
            <MonoIcon name="analytics" size={18} />
            <h3 className="font-semibold text-lg">Ciclo PDCA da IA</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-background">
              <p className="text-xs uppercase text-text-secondary font-semibold mb-2">Plan</p>
              <textarea
                value={pdcaPlan}
                onChange={(event) => setPdcaPlan(event.target.value)}
                className="w-full rounded-md border border-border bg-surface p-2 text-sm"
                rows={3}
              />
            </div>
            <div className="p-3 rounded-lg bg-background">
              <p className="text-xs uppercase text-text-secondary font-semibold mb-2">Do</p>
              <p className="text-sm text-text-secondary mb-2">Executar ações recomendadas para leads quentes e reativação.</p>
              <Button
                variant={pdcaStatus.do ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => togglePdcaStep('do')}
              >
                {pdcaStatus.do ? 'Em execução' : 'Iniciar execução'}
              </Button>
            </div>
            <div className="p-3 rounded-lg bg-background">
              <p className="text-xs uppercase text-text-secondary font-semibold mb-2">Check</p>
              <p className="text-sm text-text-secondary">
                Feedback útil: <strong>{feedbackStats.helpfulRate}%</strong> ({feedbackStats.helpful}/{feedbackStats.total || 0})
              </p>
              <Button
                variant={pdcaStatus.check ? 'primary' : 'secondary'}
                size="sm"
                className="mt-2"
                onClick={() => togglePdcaStep('check')}
              >
                {pdcaStatus.check ? 'Revisão feita' : 'Registrar revisão'}
              </Button>
            </div>
            <div className="p-3 rounded-lg bg-background">
              <p className="text-xs uppercase text-text-secondary font-semibold mb-2">Act</p>
              <p className="text-sm text-text-secondary mb-2">Ajustar scripts e priorização de leads conforme resultados.</p>
              <Button
                variant={pdcaStatus.act ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => togglePdcaStep('act')}
              >
                {pdcaStatus.act ? 'Ajustes aplicados' : 'Aplicar ajustes'}
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation 
        items={navItems}
        activeIndex={activeTab}
        onItemClick={setActiveTab}
      />
    </div>
  );
};

export default CoachIAScreen;
