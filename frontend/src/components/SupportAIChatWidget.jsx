import React, { useState, useRef, useEffect } from 'react';
import { useSupportAI } from '../context/SupportAIContext';

const SupportAIChatWidget = () => {
  const { 
    isOpen, 
    setIsOpen, 
    currentConversation, 
    sendMessage,
    newConversation,
    knowledgeBase 
  } = useSupportAI();
  
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const userType = typeof localStorage !== 'undefined' ? localStorage.getItem('userType') : 'corretor';
  const plan = typeof localStorage !== 'undefined' ? localStorage.getItem('plan') || 'pro' : 'pro';
  const hasAccess = true; // Liberado para testes independente do plano

  if (!hasAccess) return null;

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentConversation?.messages]);

  // Enviar mensagem
  const handleSend = async () => {
    if (!input.trim()) return;

    setLoading(true);
    const message = input;
    setInput('');

    // Simular delay de processamento
    setTimeout(() => {
      sendMessage(message);
      setLoading(false);
    }, 500);
  };

  const insertQuestion = (question) => {
    setInput(question);
  };

  const containerStyle = {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: 999,
    fontFamily: 'system-ui, -apple-system, sans-serif',
  };

  const toggleButtonStyle = {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #2665b8 0%, #143a6b 100%)',
    color: 'white',
    border: '3px solid white',
    cursor: 'pointer',
    fontSize: '24px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 0,
  };

  const chatBoxStyle = {
    display: isOpen ? 'flex' : 'none',
    flexDirection: 'column',
    position: 'absolute',
    bottom: '80px',
    right: '0',
    width: '380px',
    maxHeight: '600px',
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
    overflow: 'hidden',
  };

  const headerStyle = {
    background: 'linear-gradient(135deg, #2665b8 0%, #143a6b 100%)',
    color: 'white',
    padding: '16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const messagesContainerStyle = {
    flex: 1,
    overflowY: 'auto',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    maxHeight: '400px',
  };

  const messageStyle = (isUser) => ({
    padding: '10px 14px',
    borderRadius: '8px',
    maxWidth: '85%',
    wordWrap: 'break-word',
    background: isUser ? '#e3f2fd' : '#f5f5f5',
    color: isUser ? '#143a6b' : '#333',
    alignSelf: isUser ? 'flex-end' : 'flex-start',
    fontSize: '13px',
    lineHeight: '1.4',
    display: 'flex',
    gap: '8px',
    alignItems: 'flex-start',
  });

  const inputContainerStyle = {
    display: 'flex',
    gap: '8px',
    padding: '12px',
    borderTop: '1px solid #eee',
  };

  const inputStyle = {
    flex: 1,
    padding: '10px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '13px',
    fontFamily: 'inherit',
  };

  const sendButtonStyle = {
    background: '#eaf1fb',
    color: '#0f2744',
    border: '1px solid #c7d5ed',
    borderRadius: '6px',
    padding: '10px 16px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
  };

  const suggestionsStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: '200px',
    overflowY: 'auto',
    padding: '12px',
    borderTop: '1px solid #eee',
  };

  const suggestionButtonStyle = {
    padding: '8px 12px',
    background: '#f9f9f9',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    textAlign: 'left',
    transition: 'all 0.2s',
    color: '#333',
  };

  const closeButtonStyle = {
    background: 'none',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    fontSize: '20px',
  };

  return (
    <div style={containerStyle}>
      {/* Toggle Button */}
      <button
        style={toggleButtonStyle}
        onClick={() => setIsOpen(!isOpen)}
        title="Fale com Michele - Assistente Virtual IA"
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        <img 
          src="/michele.png" 
          alt="Michele - Assistente Virtual" 
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => e.target.style.display = 'none'}
        />
      </button>

      {/* Chat Box */}
      <div style={chatBoxStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img 
              src="/michele.png" 
              alt="Michele" 
              style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '50%', 
                border: '2px solid white',
                objectFit: 'cover'
              }}
              onError={(e) => e.target.style.display = 'none'}
            />
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Michele - IA Assistente</h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '12px', opacity: 0.9 }}>Disponível 24/7</p>
            </div>
          </div>
          <button
            style={closeButtonStyle}
            onClick={() => setIsOpen(false)}
          >
            ✕
          </button>
        </div>

        {/* Messages */}
        <div style={messagesContainerStyle}>
          {!currentConversation || currentConversation.messages.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#999', fontSize: '13px', padding: '20px' }}>
              <img 
                src="/michele.png" 
                alt="Michele" 
                style={{ 
                  width: '80px', 
                  height: '80px', 
                  borderRadius: '50%', 
                  margin: '0 auto 12px',
                  display: 'block',
                  border: '3px solid #2665b8',
                  objectFit: 'cover'
                }}
                onError={(e) => e.target.style.display = 'none'}
              />
              <p style={{ fontWeight: '600', color: '#2665b8', fontSize: '14px' }}>👋 Olá! Sou a Michele, sua assistente virtual!</p>
              <p style={{ fontSize: '12px' }}>Estou aqui para ajudar você 24/7. Como posso te auxiliar hoje?</p>
            </div>
          ) : (
            currentConversation.messages.map((msg) => (
              <div key={msg.id} style={messageStyle(msg.type === 'user')}>
                {msg.type === 'assistant' && (
                  <img 
                    src="/michele.png" 
                    alt="Michele" 
                    style={{ 
                      width: '28px', 
                      height: '28px', 
                      borderRadius: '50%',
                      objectFit: 'cover',
                      flexShrink: 0
                    }}
                    onError={(e) => e.target.style.display = 'none'}
                  />
                )}
                <div style={{ flex: 1 }}>
                  {msg.type === 'user' ? msg.text : (
                    <>
                      <div>{msg.text}</div>
                      {msg.confidence && msg.confidence < 70 && (
                        <div style={{ fontSize: '11px', marginTop: '4px', opacity: 0.7 }}>
                          Confiança: {Math.round(msg.confidence)}%
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {(!currentConversation || currentConversation.messages.length === 0) && (
          <div style={suggestionsStyle}>
            <p style={{ margin: '0 0 8px 0', fontSize: '12px', fontWeight: '600', color: '#666' }}>Perguntas populares:</p>
            {knowledgeBase.common_questions.slice(0, 5).map((q, idx) => (
              <button
                key={idx}
                style={suggestionButtonStyle}
                onClick={() => insertQuestion(q)}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f0f0f0'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#f9f9f9'}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={inputContainerStyle}>
          <input
            type="text"
            placeholder="Digite sua pergunta..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            style={inputStyle}
            disabled={loading}
          />
          <button
            style={sendButtonStyle}
            onClick={handleSend}
            disabled={loading || !input.trim()}
          >
            {loading ? '...' : '➤'}
          </button>
        </div>

        {/* Actions */}
        <div style={{
          display: 'flex',
          gap: '8px',
          padding: '8px 12px',
          borderTop: '1px solid #eee',
          fontSize: '12px',
        }}>
          <button
            onClick={newConversation}
            style={{
              flex: 1,
              padding: '6px',
              background: '#f9f9f9',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            ✏️ Nova
          </button>
          <button
            onClick={() => setIsOpen(false)}
            style={{
              flex: 1,
              padding: '6px',
              background: '#f9f9f9',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Minimizar
          </button>
        </div>
      </div>
    </div>
  );
};

export default SupportAIChatWidget;
