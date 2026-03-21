import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSupportAI } from '../context/SupportAIContext';
import { getApiBaseUrl } from '../config/api.config';
import MarketAnalysisReport from './MarketAnalysisReport';

const SupportAIChatWidget = () => {
  const { 
    isOpen, 
    setIsOpen, 
    currentConversation, 
    sendMessage,
    newConversation,
    knowledgeBase 
  } = useSupportAI();
  const navigate = useNavigate();
  
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isVoiceSupported, setIsVoiceSupported] = useState(true);
  const recognitionRef = useRef(null);
  const [analyzeProperty, setAnalyzeProperty] = useState(null);
  const messagesEndRef = useRef(null);
  const [pdcaStage, setPdcaStage] = useState(() => {
    return localStorage.getItem('michele_pdca_stage') || 'plan';
  });
  const [pdcaData, setPdcaData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('michele_pdca_data') || '{}');
    } catch {
      return {};
    }
  });
  const [insightsStage, setInsightsStage] = useState(() => {
    const stored = localStorage.getItem('michele_insights_stage');
    return stored ? parseInt(stored, 10) : null;
  });
  const [insightsData, setInsightsData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('michele_insights_data') || '{}');
    } catch {
      return {};
    }
  });
  const userType = typeof localStorage !== 'undefined' ? localStorage.getItem('userType') : 'corretor';
  const plan = typeof localStorage !== 'undefined' ? localStorage.getItem('plan') || 'pro' : 'pro';
  const hasAccess = true; // Liberado para testes independente do plano

  if (!hasAccess) return null;

  // Configurar reconhecimento de voz
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsVoiceSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join('');
      setInput(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentConversation?.messages]);

  useEffect(() => {
    localStorage.setItem('michele_pdca_stage', pdcaStage);
    localStorage.setItem('michele_pdca_data', JSON.stringify(pdcaData));
  }, [pdcaStage, pdcaData]);

  useEffect(() => {
    if (insightsStage === null) {
      localStorage.removeItem('michele_insights_stage');
    } else {
      localStorage.setItem('michele_insights_stage', String(insightsStage));
    }
    localStorage.setItem('michele_insights_data', JSON.stringify(insightsData));
  }, [insightsStage, insightsData]);

  // Parar voz ao minimizar
  useEffect(() => {
    if (!isOpen && isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isOpen, isListening]);

  // Detectar pedido de análise de imóvel
  const detectAnalysisRequest = (text) => {
    const lowerText = text.toLowerCase();
    const analyzeKeywords = ['analisar', 'análise', 'mercado', 'valor', 'preço', 'avaliação'];
    const propertyKeywords = ['imovel', 'imóvel', 'propriedade', 'casa', 'apartamento', 'comercial'];
    
    const hasAnalyzeKeyword = analyzeKeywords.some(kw => lowerText.includes(kw));
    const hasPropertyKeyword = propertyKeywords.some(kw => lowerText.includes(kw));
    
    return hasAnalyzeKeyword && hasPropertyKeyword;
  };

  const detectTrainingRequest = (text) => {
    const lowerText = text.toLowerCase();
    const trainingKeywords = ['treinamento', 'treinar', 'curso', 'aula', 'lição', 'lesson', 'aprendizado'];
    return trainingKeywords.some((kw) => lowerText.includes(kw));
  };

  const detectImageAnalysisRequest = (text) => {
    const lowerText = text.toLowerCase();
    const imageKeywords = ['imagem', 'imagens', 'foto', 'fotos', 'descrição', 'descrever', 'anúncio', 'texto do imóvel'];
    return imageKeywords.some((kw) => lowerText.includes(kw));
  };

  const detectMatchRequest = (text) => {
    const lowerText = text.toLowerCase();
    const matchKeywords = ['comprador', 'potencial', 'perfil', 'cruzamento', 'combinar', 'match', 'clientes ideais'];
    return matchKeywords.some((kw) => lowerText.includes(kw));
  };

  // Carregar última propriedade do localStorage para análise
  const getLastProperty = () => {
    try {
      const properties = JSON.parse(localStorage.getItem('properties') || '[]');
      return properties.length > 0 ? properties[properties.length - 1] : null;
    } catch (e) {
      console.error('Erro ao carregar propriedades:', e);
      return null;
    }
  };

  const getPropertyImageUrls = (property) => {
    if (!property) return [];
    const possibleArrays = [property.imageUrls, property.images, property.photos];
    const flat = possibleArrays.flatMap((arr) => (Array.isArray(arr) ? arr : []));
    return flat.filter((url) => typeof url === 'string' && url.trim().length > 0);
  };

  const handleImageAnalysis = async (property) => {
    if (!property) {
      sendMessage('Para analisar imagens, preciso de um imóvel cadastrado com fotos.');
      return;
    }

    const imageUrls = getPropertyImageUrls(property);
    if (imageUrls.length === 0) {
      sendMessage('Não encontrei fotos nesse imóvel. Envie as URLs das imagens para eu analisar.');
      return;
    }

    const payload = {
      propertyId: property.id || property._id || property.propertyId,
      imageUrls,
      region: property.city || property.region || 'Região não informada',
      address: property.address || property.endereco || property.street || '',
    };

    const token = localStorage.getItem('token');
    const response = await fetch(`${getApiBaseUrl()}/market-analysis/analyze-images`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : undefined,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || 'Falha ao analisar imagens');
    }

    await response.json();
    sendMessage(`Análise de imagens concluída para "${property.title || 'seu imóvel'}". Posso gerar a descrição do anúncio também.`);
  };

  const handleDescriptionRequest = async (property) => {
    if (!property || !(property.id || property._id)) {
      sendMessage('Para gerar a descrição, preciso de um imóvel cadastrado.');
      return;
    }

    const token = localStorage.getItem('token');
    const propertyId = property.id || property._id;
    const response = await fetch(`${getApiBaseUrl()}/ai/generate-description/${propertyId}`, {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || 'Falha ao gerar descrição');
    }

    const data = await response.json();
    const description = data?.description || data?.data?.description || data?.text || data?.content;
    sendMessage(description ? description : 'Descrição gerada com sucesso.');
  };

  const handleBuyerMatchRequest = async (property) => {
    if (!property || !(property.id || property._id)) {
      sendMessage('Para cruzar clientes, preciso de um imóvel cadastrado.');
      return;
    }

    const token = localStorage.getItem('token');
    const propertyId = property.id || property._id;
    const response = await fetch(`${getApiBaseUrl()}/api/properties/${propertyId}/matches?limit=5`, {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || 'Falha ao cruzar clientes');
    }

    const data = await response.json();
    if (!data.matches || data.matches.length === 0) {
      sendMessage('Não encontrei compradores com perfil compatível para este imóvel.');
      return;
    }

    const lines = data.matches.map((m, idx) => {
      const reason = m.reasons?.length ? ` • ${m.reasons.slice(0, 2).join(', ')}` : '';
      return `${idx + 1}. ${m.name} (${m.score} pts)${reason}`;
    });

    sendMessage(`Encontrei possíveis compradores para "${property.title || 'seu imóvel'}":\n${lines.join('\n')}`);
  };

  const getNextPdcaPrompt = (stage) => {
    switch (stage) {
      case 'plan':
        return 'PDCA: qual é o objetivo principal agora? (ex: vender imóvel X, captar leads, treinar equipe)';
      case 'do':
        return 'PDCA: o que você já fez ou está fazendo para esse objetivo?';
      case 'check':
        return 'PDCA: quais resultados você está observando até agora?';
      case 'act':
        return 'PDCA: o que devemos ajustar ou melhorar a partir desses resultados?';
      default:
        return 'PDCA: quer iniciar um novo ciclo com outro objetivo?';
    }
  };

  const advancePdcaStage = (stage) => {
    if (stage === 'plan') return 'do';
    if (stage === 'do') return 'check';
    if (stage === 'check') return 'act';
    return 'plan';
  };

  const insightsPrompts = [
    'Quais nichos de mercado você quer priorizar? (ex: médio padrão, alto padrão, студио, comercial)',
    'Quais regiões/bairros estão em alta no momento?',
    'Que tendências arquitetônicas você vê ganhando força?',
    'Há outros fatores locais que podem melhorar nossas análises?'
  ];

  const startInsightsFlow = () => {
    setInsightsStage(0);
    setTimeout(() => {
      sendMessage(`Insights: ${insightsPrompts[0]}`);
    }, 300);
  };

  const handleInsightsResponse = (text) => {
    if (insightsStage === null) return false;

    const lower = text.toLowerCase();
    if (lower.includes('pular') || lower.includes('depois')) {
      setInsightsStage(null);
      sendMessage('Sem problemas. Quando quiser, retomamos os insights de mercado.');
      return true;
    }

    const nextData = { ...insightsData };
    if (insightsStage === 0) nextData.niches = text;
    if (insightsStage === 1) nextData.hotspots = text;
    if (insightsStage === 2) nextData.trends = text;
    if (insightsStage === 3) nextData.otherFactors = text;
    setInsightsData(nextData);

    const nextStage = insightsStage + 1;
    if (nextStage >= insightsPrompts.length) {
      setInsightsStage(null);
      sendMessage('Perfeito! Vou usar esses insights para refinar minhas análises.');
      return true;
    }

    setInsightsStage(nextStage);
    setTimeout(() => {
      sendMessage(`Insights: ${insightsPrompts[nextStage]}`);
    }, 300);
    return true;
  };

  const updatePdcaFromMessage = (text) => {
    const nextData = { ...pdcaData };
    if (pdcaStage === 'plan' && !nextData.plan) nextData.plan = text;
    if (pdcaStage === 'do' && !nextData.do) nextData.do = text;
    if (pdcaStage === 'check' && !nextData.check) nextData.check = text;
    if (pdcaStage === 'act' && !nextData.act) nextData.act = text;

    setPdcaData(nextData);
    const nextStage = advancePdcaStage(pdcaStage);
    setPdcaStage(nextStage);

    if (pdcaStage === 'act') {
      startInsightsFlow();
      return;
    }

    setTimeout(() => {
      sendMessage(getNextPdcaPrompt(nextStage));
    }, 300);
  };

  // Enviar mensagem
  const handleSend = async () => {
    if (!input.trim()) return;

    const message = input;
    setInput('');

    if (handleInsightsResponse(message)) {
      return;
    }

    // Treinamentos
    if (detectTrainingRequest(message)) {
      sendMessage('Abrindo área de treinamentos para você.');
      navigate('/lessons');
      updatePdcaFromMessage(message);
      return;
    }

    // Cruzamento de clientes com imóveis
    if (detectMatchRequest(message)) {
      const property = getLastProperty();
      setLoading(true);
      try {
        await handleBuyerMatchRequest(property);
      } catch (err) {
        sendMessage(`Não consegui cruzar clientes agora. ${err.message}`);
      } finally {
        setLoading(false);
      }
      updatePdcaFromMessage(message);
      return;
    }

    // Análise de imagens e descrição
    if (detectImageAnalysisRequest(message)) {
      const property = getLastProperty();
      setLoading(true);
      try {
        await handleImageAnalysis(property);
      } catch (err) {
        sendMessage(`Não consegui analisar as imagens agora. ${err.message}`);
      } finally {
        setLoading(false);
      }
      updatePdcaFromMessage(message);
      return;
    }

    if (message.toLowerCase().includes('descrição') || message.toLowerCase().includes('anúncio')) {
      const property = getLastProperty();
      setLoading(true);
      try {
        await handleDescriptionRequest(property);
      } catch (err) {
        sendMessage(`Não consegui gerar a descrição agora. ${err.message}`);
      } finally {
        setLoading(false);
      }
      updatePdcaFromMessage(message);
      return;
    }

    // Verificar se é pedido de análise de mercado
    if (detectAnalysisRequest(message)) {
      const property = getLastProperty();
      if (property) {
        setAnalyzeProperty(property);
        setLoading(true);
        
        setTimeout(() => {
          sendMessage(`Iniciando análise de mercado para: "${property.title}"`);
          setLoading(false);
        }, 500);
        updatePdcaFromMessage(message);
        return;
      }
    }

    setLoading(true);
    setTimeout(() => {
      sendMessage(message);
      setLoading(false);
      updatePdcaFromMessage(message);
    }, 500);
  };

  const insertQuestion = (question) => {
    setInput(question);
  };

  const toggleListening = () => {
    if (!isVoiceSupported || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (err) {
      setIsListening(false);
    }
  };

  const containerStyle = {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: 999,
    fontFamily: 'system-ui, -apple-system, sans-serif',
  };

  const toggleButtonStyle = {
    width: '80px',
    height: '80px',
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

  const micButtonStyle = {
    background: isListening ? '#ffecec' : '#f3f6fb',
    color: isListening ? '#b91c1c' : '#0f2744',
    border: `1px solid ${isListening ? '#f5b5b5' : '#c7d5ed'}`,
    borderRadius: '6px',
    padding: '10px 12px',
    cursor: isVoiceSupported ? 'pointer' : 'not-allowed',
    fontSize: '14px',
    fontWeight: '600',
    opacity: isVoiceSupported ? 1 : 0.5,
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

      {/* Modal de Análise de Mercado */}
      {analyzeProperty && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 998,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            maxWidth: '900px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            position: 'relative'
          }}>
            <button
              onClick={() => setAnalyzeProperty(null)}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: '#f0f0f0',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                color: '#666',
                zIndex: 999,
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ✕
            </button>
            <MarketAnalysisReport 
              propertyId={analyzeProperty.id}
              propertyData={analyzeProperty}
              onClose={() => setAnalyzeProperty(null)}
            />
          </div>
        </div>
      )}

      {/* Chat Box */}
      <div style={chatBoxStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img 
              src="/michele.png" 
              alt="Michele" 
              style={{ 
                width: '60px', 
                height: '60px', 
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
                      width: '40px', 
                      height: '40px', 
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
            {knowledgeBase.common_questions.slice(0, 4).map((q, idx) => (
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
            <button
              style={{...suggestionButtonStyle, background: '#e3f2fd', color: '#003D82', fontWeight: '600'}}
              onClick={() => {
                const property = getLastProperty();
                if (property) {
                  setAnalyzeProperty(property);
                  sendMessage(`Iniciando análise de mercado para: "${property.title}"`);
                } else {
                  insertQuestion('Análise de mercado para meu imóvel');
                }
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#bbdefb'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#e3f2fd'}
              title="Análise do último imóvel cadastrado"
            >
              📊 Análise de Mercado
            </button>
          </div>
        )}

        {/* Input */}
        <div style={inputContainerStyle}>
          <button
            type="button"
            style={micButtonStyle}
            onClick={toggleListening}
            disabled={!isVoiceSupported}
            title={isVoiceSupported ? (isListening ? 'Parar gravação' : 'Falar com a Michele') : 'Reconhecimento de voz não suportado'}
          >
            {isListening ? '■' : '🎤'}
          </button>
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
            Nova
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

