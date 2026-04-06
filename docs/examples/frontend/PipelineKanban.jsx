/**
 * frontend/src/components/PipelineKanban.jsx
 *
 * Kanban de pipeline de vendas com drag-and-drop.
 * Demonstra: composição de componentes, SRP (cada sub-componente uma responsabilidade).
 */

import { useState, useCallback, memo } from 'react';

const STAGES = [
  { id: 'prospeccao', label: 'Prospecção', color: '#6366f1' },
  { id: 'qualificacao', label: 'Qualificação', color: '#3b82f6' },
  { id: 'visita', label: 'Visita', color: '#f59e0b' },
  { id: 'proposta', label: 'Proposta', color: '#8b5cf6' },
  { id: 'negociacao', label: 'Negociação', color: '#ef4444' },
  { id: 'fechado', label: 'Fechado ✅', color: '#22c55e' },
];

// Cores de SLA: verde < 2 dias, amarelo 2-5 dias, vermelho > 5 dias
function getSlaColor(lastActivityAt) {
  if (!lastActivityAt) return '#ef4444';
  const days = (Date.now() - new Date(lastActivityAt).getTime()) / (1000 * 60 * 60 * 24);
  if (days <= 2) return '#22c55e';
  if (days <= 5) return '#f59e0b';
  return '#ef4444';
}

// --- DealCard: apenas renderiza um card de negócio ---
const DealCard = memo(function DealCard({ deal, onDragStart }) {
  const slaColor = getSlaColor(deal.lastActivityAt);
  const formattedValue = new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL', maximumFractionDigits: 0,
  }).format(deal.value);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, deal._id)}
      style={{
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: 8,
        padding: '12px',
        marginBottom: 8,
        cursor: 'grab',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 600, fontSize: 14 }}>{deal.clientName}</span>
        <span
          style={{
            width: 10, height: 10, borderRadius: '50%',
            background: slaColor, flexShrink: 0,
          }}
          title="Indicador de SLA"
        />
      </div>
      <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
        {deal.propertyTitle}
      </div>
      <div style={{ fontWeight: 700, color: '#0A60FF', marginTop: 6, fontSize: 13 }}>
        {formattedValue}
      </div>
      {deal.expectedCloseDate && (
        <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
          Previsão: {new Date(deal.expectedCloseDate).toLocaleDateString('pt-BR')}
        </div>
      )}
    </div>
  );
});

// --- KanbanColumn: renderiza uma coluna do pipeline ---
const KanbanColumn = memo(function KanbanColumn({
  stage, deals, onDrop, onDragOver, onDragStart, totalValue,
}) {
  return (
    <div
      style={{ minWidth: 220, flex: 1 }}
      onDrop={(e) => onDrop(e, stage.id)}
      onDragOver={onDragOver}
    >
      {/* Header da coluna */}
      <div
        style={{
          background: stage.color,
          color: '#fff',
          borderRadius: '8px 8px 0 0',
          padding: '8px 12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontWeight: 600, fontSize: 13 }}>{stage.label}</span>
        <span style={{ background: 'rgba(255,255,255,0.25)', borderRadius: 12, padding: '2px 8px', fontSize: 12 }}>
          {deals.length}
        </span>
      </div>

      {/* Valor total da coluna */}
      <div style={{ background: '#f9fafb', padding: '6px 12px', fontSize: 12, color: '#374151', borderBottom: '1px solid #e5e7eb' }}>
        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(totalValue)}
      </div>

      {/* Cards da coluna */}
      <div
        style={{
          background: '#f3f4f6',
          borderRadius: '0 0 8px 8px',
          padding: 8,
          minHeight: 120,
        }}
      >
        {deals.map((deal) => (
          <DealCard key={deal._id} deal={deal} onDragStart={onDragStart} />
        ))}
        {deals.length === 0 && (
          <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13, padding: '20px 0' }}>
            Arraste um negócio aqui
          </div>
        )}
      </div>
    </div>
  );
});

// --- PipelineKanban: componente principal ---
export default function PipelineKanban({ deals: initialDeals, onStageChange }) {
  const [deals, setDeals] = useState(initialDeals || []);
  const [draggingId, setDraggingId] = useState(null);

  const handleDragStart = useCallback((e, dealId) => {
    e.dataTransfer.effectAllowed = 'move';
    setDraggingId(dealId);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (e, newStage) => {
      e.preventDefault();
      if (!draggingId) return;

      const deal = deals.find((d) => d._id === draggingId);
      if (!deal || deal.stage === newStage) return;

      const previousStage = deal.stage;

      // Otimistic update
      setDeals((prev) =>
        prev.map((d) => (d._id === draggingId ? { ...d, stage: newStage } : d)),
      );

      // Persistir no backend
      onStageChange?.(draggingId, newStage, previousStage);
      setDraggingId(null);
    },
    [draggingId, deals, onStageChange],
  );

  return (
    <div style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '16px 0' }}>
      {STAGES.map((stage) => {
        const stageDeals = deals.filter((d) => d.stage === stage.id);
        const totalValue = stageDeals.reduce((sum, d) => sum + (d.value || 0), 0);
        return (
          <KanbanColumn
            key={stage.id}
            stage={stage}
            deals={stageDeals}
            totalValue={totalValue}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragStart={handleDragStart}
          />
        );
      })}
    </div>
  );
}
