import React, { useState } from 'react';
// import axios from 'axios';

const CopilotActions = ({ clientId }) => {
  const [generatedText, setGeneratedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async (type) => {
    setIsLoading(true);
    setGeneratedText('Gerando texto mágico com IA... (Simulação)');

    // Simulação de delay da API
    setTimeout(() => {
      if (type === 'whatsapp') {
        setGeneratedText("Olá! Vi que você gostou do Apto no Leblon. Surgiu alguma dúvida? 😊");
      } else {
        setGeneratedText("Assunto: Novas oportunidades para você\n\nOlá! Selecionei 3 imóveis...");
      }
      setIsLoading(false);
    }, 1500);
  };return (
  <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', marginTop: '20px' }}>
    <h4 style={{ margin: '0 0 10px 0' }}>✨ Copiloto Infinity</h4>
    <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
      <button onClick={() => handleGenerate('whatsapp')} disabled={isLoading}>
        Gerar WhatsApp
      </button>
      <button onClick={() => handleGenerate('email')} disabled={isLoading}>
        Gerar E-mail
      </button>
    </div>
    {generatedText && (
      <textarea 
        value={generatedText} 
        readOnly 
        style={{ width: '100%', height: '80px', padding: '10px' }} 
      />
    )}
  </div>
);
};

export default CopilotActions;