import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSupportAI } from '../context/SupportAIContext';
import MonoIcon from '../components/MonoIcon';

const SupportScreen = () => {
  const navigate = useNavigate();
  const {
    conversations,
    currentConversation,
    selectConversation,
    newConversation,
    deleteConversation,
    sendMessage,
    knowledgeBase
  } = useSupportAI();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCategories, setShowCategories] = useState(false);

  const plan = typeof localStorage !== 'undefined' ? localStorage.getItem('plan') || 'pro' : 'pro';
    const hasAccess = true; // Liberar para testes independentemente do plano

  if (!hasAccess) {
    return (
      <div style={styles.noAccessContainer}>
        <div style={styles.noAccessCard}>
          <h2>Suporte IA Exclusivo</h2>
          <p>Este recurso está disponível apenas para planos Infinity e superiores.</p>
          <button
            onClick={() => navigate('/dashboard')}
            style={styles.upgradeButton}
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleSend = () => {
    if (!input.trim()) return;

    setLoading(true);
    const message = input;
    setInput('');

    setTimeout(() => {
      sendMessage(message);
      setLoading(false);
    }, 500);
  };

  // Filtrar categorias
  const getQuestionsForCategory = () => {
    if (selectedCategory === 'all') {
      return Object.values(knowledgeBase.categories).flatMap(cat => cat.questions);
    }
    return knowledgeBase.categories[selectedCategory]?.questions || [];
  };

  const questions = getQuestionsForCategory();

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <button
          onClick={() => navigate('/dashboard')}
          style={styles.backButton}
        >
          ← Voltar
        </button>
        <h1 style={{ ...styles.title, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MonoIcon name="bot" size={18} />
          Suporte com IA
        </h1>
        <div style={{ width: '40px' }} />
      </div>

      <div style={styles.content}>
        {/* Sidebar com Histórico */}
        <div style={styles.sidebar}>
          <div style={styles.sidebarSection}>
            <h3 style={styles.sectionTitle}>Conversas</h3>
            <button
              onClick={newConversation}
              style={styles.newChatButton}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="star" size={14} />
                Nova Conversa
              </span>
            </button>
          </div>

          <div style={styles.conversationsList}>
            {conversations.length === 0 ? (
              <p style={styles.emptyText}>Nenhuma conversa ainda</p>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  style={{
                    ...styles.conversationItem,
                    background: currentConversation?.id === conv.id ? '#e3f2fd' : 'transparent',
                  }}
                >
                  <div
                    onClick={() => selectConversation(conv.id)}
                    style={{ flex: 1, cursor: 'pointer' }}
                  >
                    <p style={styles.conversationTitle}>{conv.title}</p>
                    <p style={styles.conversationDate}>
                      {new Date(conv.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteConversation(conv.id)}
                    style={styles.deleteButton}
                  >
                    <MonoIcon name="error" size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div style={styles.mainArea}>
          {/* Tab de Categorias */}
          <div style={styles.categoriesTab}>
            <button
              onClick={() => setShowCategories(!showCategories)}
              style={styles.categoryToggle}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="cap" size={14} />
                Categorias {showCategories ? '▼' : '▶'}
              </span>
            </button>

            {showCategories && (
              <div style={styles.categoryGrid}>
                <button
                  onClick={() => setSelectedCategory('all')}
                  style={{
                    ...styles.categoryButton,
                    background: selectedCategory === 'all' ? '#2665b8' : '#f5f5f5',
                    color: selectedCategory === 'all' ? 'white' : '#333',
                  }}
                >
                  Todas
                </button>
                {Object.entries(knowledgeBase.categories).map(([key, category]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedCategory(key)}
                    style={{
                      ...styles.categoryButton,
                      background: selectedCategory === key ? '#2665b8' : '#f5f5f5',
                      color: selectedCategory === key ? 'white' : '#333',
                    }}
                  >
                    {category.icon} {category.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Chat Area */}
          <div style={styles.chatArea}>
            {/* Messages */}
            <div style={styles.messagesContainer}>
              {!currentConversation || currentConversation.messages.length === 0 ? (
                <div style={styles.welcomeContainer}>
                  <h2 style={{ ...styles.welcomeTitle, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MonoIcon name="bot" size={18} />
                    Bem-vindo ao Suporte com IA
                  </h2>
                  <p style={styles.welcomeText}>
                    Faça qualquer pergunta sobre como usar o CorretorPRO. Estou aqui para ajudar 24/7!
                  </p>

                  {/* Quick Questions */}
                  <div style={styles.quickQuestionsContainer}>
                    <h4 style={styles.quickQuestionsTitle}>Perguntas Populares:</h4>
                    <div style={styles.quickQuestionsGrid}>
                      {knowledgeBase.common_questions.slice(0, 6).map((q, idx) => (
                        <button
                          key={idx}
                          onClick={() => setInput(q)}
                          style={styles.quickQuestionButton}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#e3f2fd'}
                          onMouseLeave={(e) => e.currentTarget.style.background = '#f9f9f9'}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                currentConversation.messages.map((msg) => (
                  <div key={msg.id} style={messageStyle(msg.type === 'user')}>
                    <div style={msg.type === 'user' ? styles.userMessageContent : styles.aiMessageContent}>
                      {msg.text}
                    </div>
                    {msg.type === 'ai' && msg.confidence && (
                      <div style={styles.confidenceIndicator}>
                        Relevância: {Math.round(msg.confidence)}%
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Questions Display (if showing categories) */}
            {(!currentConversation || currentConversation.messages.length === 0) && showCategories && (
              <div style={styles.questionsPanel}>
                <h4 style={styles.questionsPanelTitle}>
                  {selectedCategory === 'all' ? 'Todas as Perguntas' : knowledgeBase.categories[selectedCategory]?.name}
                </h4>
                <div style={styles.questionsList}>
                  {questions.map((q) => (
                    <button
                      key={q.id}
                      onClick={() => setInput(q.question)}
                      style={styles.questionItem}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#e3f2fd'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                    >
                      <div style={styles.questionText}>{q.question}</div>
                      <div style={styles.questionArrow}>→</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Area */}
            <div style={styles.inputArea}>
              <input
                type="text"
                placeholder="Digite sua pergunta e pressione Enter..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                style={styles.input}
                disabled={loading}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                style={styles.sendButton}
              >
                {loading ? '⏳' : '➤'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Message Component Helper
const messageStyle = (isUser) => ({
  display: 'flex',
  justifyContent: isUser ? 'flex-end' : 'flex-start',
  marginBottom: '12px',
  animation: 'fadeIn 0.3s ease-in',
});

// Styles
const styles = {
  container: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: '#f9f9f9',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },

  header: {
    background: 'linear-gradient(135deg, #2665b8 0%, #143a6b 100%)',
    color: 'white',
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },

  backButton: {
    background: 'rgba(255,255,255,0.2)',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
  },

  title: {
    fontSize: '20px',
    fontWeight: '600',
    margin: 0,
  },

  content: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },

  sidebar: {
    width: '280px',
    background: 'white',
    borderRight: '1px solid #eee',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
  },

  sidebarSection: {
    padding: '16px',
    borderBottom: '1px solid #eee',
  },

  sectionTitle: {
    margin: '0 0 12px 0',
    fontSize: '13px',
    fontWeight: '600',
    textTransform: 'uppercase',
    color: '#666',
  },

  newChatButton: {
    width: '100%',
    padding: '10px',
    background: '#eaf1fb',
    color: '#0f2744',
    border: '1px solid #c7d5ed',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
  },

  conversationsList: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px',
  },

  conversationItem: {
    padding: '10px',
    marginBottom: '4px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },

  conversationTitle: {
    margin: 0,
    fontSize: '13px',
    fontWeight: '500',
    color: '#333',
  },

  conversationDate: {
    margin: '4px 0 0 0',
    fontSize: '11px',
    color: '#999',
  },

  deleteButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    fontSize: '14px',
  },

  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: '12px',
    padding: '20px',
  },

  mainArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },

  categoriesTab: {
    background: 'white',
    borderBottom: '1px solid #eee',
    padding: '12px 16px',
  },

  categoryToggle: {
    background: '#f5f5f5',
    border: '1px solid #ddd',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '500',
  },

  categoryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
    gap: '8px',
    marginTop: '12px',
  },

  categoryButton: {
    padding: '8px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    cursor: 'pointer',
    fontSize: '12px',
    transition: 'all 0.2s',
  },

  chatArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    background: 'white',
  },

  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },

  welcomeContainer: {
    textAlign: 'center',
    padding: '40px 20px',
  },

  welcomeTitle: {
    fontSize: '22px',
    fontWeight: '600',
    color: '#333',
    margin: '0 0 12px 0',
  },

  welcomeText: {
    fontSize: '14px',
    color: '#666',
    margin: '0 0 24px 0',
    maxWidth: '500px',
    marginLeft: 'auto',
    marginRight: 'auto',
  },

  quickQuestionsContainer: {
    maxWidth: '600px',
    marginLeft: 'auto',
    marginRight: 'auto',
  },

  quickQuestionsTitle: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#666',
    textAlign: 'left',
    margin: '0 0 12px 0',
  },

  quickQuestionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '8px',
  },

  quickQuestionButton: {
    padding: '10px 12px',
    background: '#f9f9f9',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    textAlign: 'left',
    transition: 'all 0.2s',
  },

  userMessageContent: {
    background: '#e3f2fd',
    color: '#143a6b',
    padding: '12px 14px',
    borderRadius: '8px',
    maxWidth: '70%',
  },

  aiMessageContent: {
    background: '#f5f5f5',
    color: '#333',
    padding: '12px 14px',
    borderRadius: '8px',
    maxWidth: '70%',
    lineHeight: '1.5',
  },

  confidenceIndicator: {
    fontSize: '11px',
    color: '#999',
    marginTop: '4px',
  },

  questionsPanel: {
    flex: 1,
    padding: '20px',
    overflowY: 'auto',
  },

  questionsPanelTitle: {
    margin: '0 0 12px 0',
    fontSize: '14px',
    fontWeight: '600',
    color: '#333',
  },

  questionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },

  questionItem: {
    padding: '12px',
    background: 'white',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    transition: 'all 0.2s',
  },

  questionText: {
    textAlign: 'left',
    fontSize: '13px',
    color: '#333',
  },

  questionArrow: {
    color: '#2665b8',
    fontSize: '16px',
  },

  inputArea: {
    padding: '16px',
    borderTop: '1px solid #eee',
    display: 'flex',
    gap: '8px',
  },

  input: {
    flex: 1,
    padding: '10px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '13px',
    fontFamily: 'inherit',
  },

  sendButton: {
    background: '#eaf1fb',
    color: '#0f2744',
    border: '1px solid #c7d5ed',
    borderRadius: '6px',
    padding: '10px 16px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
  },

  noAccessContainer: {
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f9f9f9',
  },

  noAccessCard: {
    background: 'white',
    padding: '40px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
  },

  upgradeButton: {
    background: '#eaf1fb',
    color: '#0f2744',
    border: '1px solid #c7d5ed',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    marginTop: '16px',
  },
};

export default SupportScreen;

