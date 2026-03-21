import React from 'react';

const LeadScoreBadge = ({ score }) => {
  const getBadgeStyle = (s) => {
    if (s >= 90) return { color: '#FFF', background: '#DE350B', emoji: '🔥', label: 'Muito Quente' };
    if (s >= 70) return { color: '#172B4D', background: '#FFAB00', emoji: '🟠', label: 'Quente' };
    if (s >= 40) return { color: '#172B4D', background: '#00B8D9', emoji: '🔵', label: 'Morno' };
    return { color: '#42526E', background: '#DFE1E6', emoji: '❄️', label: 'Frio' };
  };

  const { color, background, emoji, label } = getBadgeStyle(score);

  return (
    <div style={{
      background,
      color,
      padding: '4px 10px',
      borderRadius: '12px',
      fontWeight: 'bold',
      display: 'inline-flex',
      alignItems: 'center',
      fontSize: '12px',
      gap: '5px'
    }}>
      {emoji} {score} - {label}
    </div>
  );
};

export default LeadScoreBadge;

