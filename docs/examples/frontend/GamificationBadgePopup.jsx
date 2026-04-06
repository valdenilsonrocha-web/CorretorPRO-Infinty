/**
 * frontend/src/components/GamificationBadgePopup.jsx
 *
 * Pop-up de conquista de badge com animação confetti.
 * Demonstra: componente focado (SRP), animação CSS pura sem dependências externas.
 */

import { useEffect, useState, memo } from 'react';

// Gera partículas de confetti
function Confetti() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: ['#0A60FF', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'][i % 5],
    delay: Math.random() * 0.5,
    duration: 0.8 + Math.random() * 0.6,
  }));

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            top: '-10px',
            width: 8,
            height: 8,
            background: p.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '0',
            animation: `confetti-fall ${p.duration}s ease-in ${p.delay}s forwards`,
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          to { transform: translateY(400px) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

/**
 * Pop-up de conquista de badge.
 * @param {Object} props
 * @param {Object} props.badge - { name, description, icon, level }
 * @param {boolean} props.visible - Controla visibilidade
 * @param {Function} props.onClose
 */
export const GamificationBadgePopup = memo(function GamificationBadgePopup({
  badge,
  visible,
  onClose,
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (visible) {
      setShow(true);
      // Auto-fechar após 5 segundos
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(onClose, 300); // aguarda animação de saída
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  if (!badge || !show) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Conquista desbloqueada: ${badge.name}`}
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        background: 'rgba(0,0,0,0.4)',
        animation: 'fadeIn 0.3s ease',
      }}
      onClick={onClose}
    >
      <Confetti />
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
          borderRadius: 20,
          padding: '32px 40px',
          textAlign: 'center',
          color: '#fff',
          maxWidth: 320,
          width: '90%',
          position: 'relative',
          animation: 'popIn 0.4s cubic-bezier(0.34,1.56,0.64,1)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ fontSize: 64, marginBottom: 12 }}>{badge.icon || '🏅'}</div>

        <div style={{ fontSize: 13, color: '#a5b4fc', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
          Nova Conquista!
        </div>

        <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px' }}>
          {badge.name}
        </h2>

        <p style={{ fontSize: 14, color: '#c7d2fe', lineHeight: 1.5 }}>
          {badge.description}
        </p>

        {badge.level && (
          <div style={{
            marginTop: 16, display: 'inline-block',
            background: '#0A60FF', borderRadius: 20,
            padding: '4px 16px', fontSize: 12, fontWeight: 600,
          }}>
            {badge.level}
          </div>
        )}

        <button
          onClick={onClose}
          style={{
            marginTop: 20,
            width: '100%',
            padding: '12px',
            background: '#fff',
            color: '#312e81',
            border: 'none',
            borderRadius: 10,
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          Continuar
        </button>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes popIn {
          from { transform: scale(0.5); opacity: 0 }
          to { transform: scale(1); opacity: 1 }
        }
      `}</style>
    </div>
  );
});
