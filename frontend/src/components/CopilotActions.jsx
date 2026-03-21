import React, { useState } from 'react';
import MonoIcon from './MonoIcon';

const CopilotActions = ({ clientId }) => {
  const [actions] = useState([
    { icon: 'info', label: 'Gerar Email', description: 'Gerar email personalizado' },
    { icon: 'info', label: 'Script de Chamada', description: 'Script otimizado para ligação' },
    { icon: 'chart', label: 'Análise de Dados', description: 'Análise comportamental do cliente' },
    { icon: 'target', label: 'Estratégia Next', description: 'Próximo passo recomendado' },
  ]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
      {actions.map((action, idx) => (
        <button
          key={idx}
          style={{
            padding: '15px',
            background: '#e3f2fd',
            border: '1px solid #0052CC',
            borderRadius: '8px',
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#0052CC';
            e.currentTarget.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#e3f2fd';
            e.currentTarget.style.color = '#333';
          }}
        >
          <div style={{ fontSize: '20px', marginBottom: '5px', display: 'flex', justifyContent: 'center' }}>
            <MonoIcon name={action.icon} size={16} />
          </div>
          <div style={{ fontSize: '12px', fontWeight: 'bold' }}>{action.label}</div>
          <div style={{ fontSize: '10px', opacity: 0.7 }}>{action.description}</div>
        </button>
      ))}
    </div>
  );
};

export default CopilotActions;

