import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const LessonScreen = () => {
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const navigate = useNavigate();

  const scenario = {
    title: "O Cliente Indeciso",
    description: "O cliente diz: 'Gostei muito, mas preciso falar com minha esposa antes de decidir qualquer coisa.' Como você mantém o compromisso vivo?",
  };

  const handleSubmit = () => {
    // Simulação da IA avaliando a resposta
    setFeedback({
      score: 85,
      text: "Boa resposta! Você validou a necessidade dele consultar a esposa. Para melhorar, tente agendar uma data específica para o retorno."
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: colors.background }}>
      {/* Header */}
      <header style={{ background: colors.primary, color: colors.surface, padding: spacing.md, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: colors.surface, fontSize: '18px', cursor: 'pointer' }}>← Voltar</button>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <img src="/configurações.png" alt="Treinamento" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
            <h1 style={{ margin: 0 }}>Treinamento IA</h1>
          </div>
          <button onClick={() => window.location.href = '/login'} style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', color: colors.surface, border: `1px solid ${colors.surface}`, borderRadius, cursor: 'pointer' }}>Sair</button>
        </div>
      </header>

      <main style={{ maxWidth: '700px', margin: '0 auto', padding: '40px 20px' }}>
        <div style={{ background: colors.surface, borderRadius, padding: '40px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          <span style={{ background: '#e3fcef', color: '#006644', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>✨ Lição do Dia</span>
          <h2 style={{ marginBottom: spacing.md, marginTop: spacing.md, color: colors.textMain }}>{scenario.title}</h2>
          <p style={{ fontSize: '16px', lineHeight: '1.6', marginBottom: '30px', color: colors.textSecondary, fontStyle: 'italic', background: '#f9f9f9', padding: '15px', borderRadius }}>
            "{scenario.description}"
          </p>
          
          {!feedback ? (
            <div>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold', color: colors.textMain }}>Sua Resposta:</label>
              <textarea 
                placeholder="Digite sua resposta aqui..." 
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                style={{ 
                  width: '100%', 
                  height: '120px', 
                  padding: '12px', 
                  marginBottom: spacing.md,
                  border: `1px solid ${colors.border}`,
                  borderRadius,
                  fontSize: '14px',
                  fontFamily: 'system-ui'
                }}
              />
              <button 
                onClick={handleSubmit}
                disabled={!answer.trim()}
                style={{ 
                  padding: '12px 30px', 
                  background: answer.trim() ? colors.primary : '#ccc', 
                  color: colors.surface, 
                  border: 'none', 
                  borderRadius, 
                  fontSize: '16px', 
                  cursor: answer.trim() ? 'pointer' : 'default',
                  fontWeight: 'bold'
                }}
              >
                Enviar Resposta
              </button>
            </div>
          ) : (
            <div style={{ background: '#e3fcef', border: '2px solid #006644', padding: spacing.md, borderRadius }}>
              <h3 style={{ color: '#006644', marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="star" size={16} />
                Nota: {feedback.score}/100
              </h3>
              <p style={{ color: colors.textMain, lineHeight: '1.6' }}>{feedback.text}</p>
              <button 
                onClick={() => { setFeedback(null); setAnswer(''); }}
                style={{ 
                  marginTop: '15px', 
                  padding: '10px 20px',
                  background: colors.primary,
                  color: colors.surface,
                  border: 'none',
                  borderRadius,
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Tentar Outro Cenário
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default LessonScreen;
