import React, { createContext, useContext, useState, useEffect } from 'react';
import knowledgeBase from '../data/supportKnowledgeBase.json';

const SupportAIContext = createContext();

export const SupportAIProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  // Carregar histórico de conversas
  useEffect(() => {
    try {
      const saved = localStorage.getItem('supportAI_conversations');
      if (saved) {
        const parsed = JSON.parse(saved);
        setConversations(parsed);
      }
    } catch (error) {
      console.error('Erro ao carregar conversas:', error);
    }
  }, []);

  // Salvar conversas no localStorage
  const saveConversations = (convs) => {
    try {
      localStorage.setItem('supportAI_conversations', JSON.stringify(convs));
    } catch (error) {
      console.error('Erro ao salvar conversas:', error);
    }
  };

  // Buscar resposta no knowledge base
  const searchKnowledgeBase = (query) => {
    const queryLower = query.toLowerCase();
    
    // Buscar em todas as perguntas
    for (const category of Object.values(knowledgeBase.categories)) {
      for (const qa of category.questions) {
        const questionLower = qa.question.toLowerCase();
        const answerLower = qa.answer.toLowerCase();
        
        // Score baseado em match
        let score = 0;
        const words = queryLower.split(' ');
        
        words.forEach(word => {
          if (word.length > 2) {
            if (questionLower.includes(word)) score += 10;
            if (answerLower.includes(word)) score += 5;
          }
        });
        
        if (score > 0) {
          return { score, qa, category };
        }
      }
    }
    
    return null;
  };

  // Gerar resposta da IA
  const generateAIResponse = (userMessage) => {
    const result = searchKnowledgeBase(userMessage);
    
    if (result && result.score > 5) {
      return {
        type: 'answer',
        text: result.qa.answer,
        questionId: result.qa.id,
        category: result.category.name,
        confidence: Math.min(100, result.score * 10),
      };
    }
    
    // Resposta padrão se não encontrar
    return {
      type: 'suggestion',
      text: `Desculpe, não encontrei uma resposta direta para sua pergunta. Aqui estão algumas sugestões:\n\n${knowledgeBase.common_questions.slice(0, 5).map(q => `• ${q}`).join('\n')}\n\nOu entre em contato com nosso suporte humano clicando em "Contate suporte"`,
      suggestions: knowledgeBase.common_questions.slice(0, 5),
    };
  };

  // Enviar mensagem
  const sendMessage = (message) => {
    if (!message.trim()) return;

    // Criar nova conversa se necessário
    let conv = currentConversation;
    if (!conv) {
      conv = {
        id: Date.now(),
        title: message.substring(0, 50) + '...',
        createdAt: new Date(),
        messages: [],
      };
      setCurrentConversation(conv);
      setConversations([conv, ...conversations]);
    }

    // Adicionar mensagem do usuário
    const userMsg = {
      id: Date.now(),
      type: 'user',
      text: message,
      timestamp: new Date(),
    };

    conv.messages.push(userMsg);

    // Gerar resposta da IA
    const aiResponse = generateAIResponse(message);
    const aiMsg = {
      id: Date.now() + 1,
      type: 'ai',
      ...aiResponse,
      timestamp: new Date(),
    };

    conv.messages.push(aiMsg);

    // Atualizar estado
    setCurrentConversation(conv);
    const updated = conversations.map(c => c.id === conv.id ? conv : c);
    setConversations(updated);
    saveConversations(updated);

    return aiMsg;
  };

  // Criar nova conversa
  const newConversation = () => {
    setCurrentConversation(null);
  };

  // Deletar conversa
  const deleteConversation = (convId) => {
    const filtered = conversations.filter(c => c.id !== convId);
    setConversations(filtered);
    saveConversations(filtered);
    if (currentConversation?.id === convId) {
      setCurrentConversation(null);
    }
  };

  // Selecionar conversa
  const selectConversation = (convId) => {
    const conv = conversations.find(c => c.id === convId);
    if (conv) {
      setCurrentConversation(conv);
    }
  };

  // Limpar todas as conversas
  const clearAll = () => {
    if (window.confirm('Tem certeza que deseja deletar todas as conversas?')) {
      setConversations([]);
      setCurrentConversation(null);
      saveConversations([]);
    }
  };

  const value = {
    conversations,
    currentConversation,
    isOpen,
    setIsOpen,
    sendMessage,
    newConversation,
    deleteConversation,
    selectConversation,
    clearAll,
    knowledgeBase,
  };

  return (
    <SupportAIContext.Provider value={value}>
      {children}
    </SupportAIContext.Provider>
  );
};

export const useSupportAI = () => {
  const context = useContext(SupportAIContext);
  if (!context) {
    throw new Error('useSupportAI deve ser usado dentro de SupportAIProvider');
  }
  return context;
};

