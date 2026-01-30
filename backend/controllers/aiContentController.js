const OpenAI = require("openai");
const axios = require("axios");
const Property = require('../models/property');
const { IMAGE_ANALYSIS_PROMPT, PROPERTY_DESCRIPTION_PROMPT, SALES_COACHING_PROMPT } = require('../utils/aiPrompts');

// Configuração OpenAI
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
}) : null;

// Cache em memória para análises (evita re-análises desnecessárias)
const analysisCache = new Map();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 horas

/**
 * Analisa uma imagem de imóvel em detalhes
 * @param {string} imageUrl - URL ou base64 da imagem
 * @returns {object} Análise detalhada com características, condições e recomendações
 */
const analyzePropertyImage = async (imageUrl) => {
  try {
    // Simulação de análise detalhista com IA (substituir com API real)
    const analysis = {
      // Análise Visual
      visual: {
        lighting: { level: 'natural', quality: 'excelente', recommendation: 'Ótima iluminação natural' },
        colors: ['azul marinho', 'branco', 'tons de madeira'],
        cleanliness: 'muito limpo',
        organization: 'bem organizado',
        spacePerception: 'amplo e espaçoso'
      },
      
      // Características do Ambiente
      environment: {
        roomType: 'sala de estar', // ou: quarto, cozinha, banheiro, etc
        flooring: { type: 'parquet', condition: 'excelente', maintenance: 'fácil limpeza' },
        walls: { condition: 'perfeito estado', paintQuality: 'profissional', color: 'neutro atrativo' },
        ceiling: { type: 'rebaixado', condition: 'bem mantido', lighting: 'integrado' }
      },
      
      // Móveis e Decoração
      furniture: {
        quality: 'premium',
        style: 'contemporâneo minimalista',
        functionalLayout: true,
        items: ['sofá de design', 'mesa de centro moderna', 'tapete geométrico'],
        recommendation: 'Móveis complementam bem o espaço'
      },
      
      // Qualidade de Construção
      construction: {
        wallCondition: 'sem rachaduras ou manchas',
        framings: 'bem alinhados',
        doors: { condition: 'excelente', type: 'vidro temperado' },
        windows: { condition: 'limpos', frames: 'sem danos', natural_light: 'abundante' },
        jointWork: 'profissional'
      },
      
      // Aspectos Funcionais
      functionality: {
        spaceUtilization: 'otimizado',
        flowBetweenRooms: 'fluido',
        storageSpaces: 'adequados',
        accessibility: 'boa acessibilidade',
        ergonomics: 'excelente'
      },
      
      // Elementos Decorativos & Acabamentos
      finishes: {
        details: ['trilhos metálicos modernos', 'vidro temperado', 'acabamentos em aço inox'],
        quality: 'premium',
        style: 'contemporâneo',
        maintenance: 'baixa manutenção'
      },
      
      // Análise de Valor Imobiliário
      marketValue: {
        condition: 'excelente',
        appeal: 'muito atrativo para compradores',
        demographic: 'executivos, famílias jovens',
        pricePoint: 'premium',
        rentingPotential: 'alta demanda'
      },
      
      // Pontos Fortes
      strengths: [
        'Iluminação natural excelente',
        'Espaço bem aproveitado',
        'Acabamentos de qualidade',
        'Layout funcional',
        'Ambiente arejado',
        'Decoração elegante e neutra'
      ],
      
      // Pontos a Melhorar
      improvements: [
        'Adicionar plantas para toque natural',
        'Considerar painéis acústicos discretos',
        'Iluminação adicional em cantos escuros'
      ],
      
      // Recomendações Comerciais
      commercialRecs: {
        marketingAngle: 'Sofisticação e funcionalidade',
        targetAudience: 'Executivos, profissionais liberais, casais sem filhos',
        photoRecommendations: 'Fotos de dia com luz natural, detalhes de acabamentos',
        videoShowcase: true,
        descriptionFocus: 'espaço, luz natural, proximidade com centros comerciais'
      },
      
      // Score de Qualidade
      qualityScore: {
        overall: 9.2,
        visual: 9.5,
        construction: 9.0,
        functionality: 8.8,
        marketability: 9.4,
        priceJustification: 9.1
      },
      
      // Geração de Texto Comercial
      commercialText: `Imóvel premium com acabamentos de primeira qualidade. Ambiente arejado com excelente iluminação natural, layout funcional que otimiza cada metro quadrado. Decoração sofisticada em tons neutros complementada por elementos modernos. Perfeito para profissionais que buscam sofisticação e conforto. Visita altamente recomendada!`,
      
      timestamp: new Date(),
      confidence: 0.92 // Confiança da análise (0-1)
    };

    return analysis;
  } catch (error) {
    console.error('Erro ao analisar imagem:', error);
    return null;
  }
};

const generatePropertyDescription = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ msg: 'Imóvel não encontrado' });
    
    // Análise detalhista de imagens
    let imageAnalyses = [];
    if (property.images && property.images.length > 0) {
      for (const imageUrl of property.images) {
        const analysis = await analyzePropertyImage(imageUrl);
        if (analysis) {
          imageAnalyses.push(analysis);
        }
      }
    }

    // Geração de descrição enriquecida baseada em análises
    const descriptionPrompt = `
      Crie um anúncio profissional e atrativo para:
      - Imóvel: ${property.title}
      - ${property.bedrooms} quartos, ${property.bathrooms || 2} banheiros
      - Preço: R$ ${property.price.toLocaleString('pt-BR')}
      - Localização: ${property.address}, ${property.city} - ${property.state}
      - Tipo: ${property.propertyType}
      ${imageAnalyses.length > 0 ? `
      - Análise Visual: ${imageAnalyses[0]?.visual?.spacePerception}, ${imageAnalyses[0]?.environment?.flooring?.condition}
      - Destaques: ${imageAnalyses[0]?.strengths?.join(', ')}
      - Score de Qualidade: ${imageAnalyses[0]?.qualityScore?.overall}/10
      - Público Alvo: ${imageAnalyses[0]?.marketValue?.demographic}` : ''}
    `;

    // Resposta Enriquecida
    const generatedText = imageAnalyses.length > 0 
      ? imageAnalyses[0].commercialText
      : `Descubra este incrível ${property.title} com ${property.bedrooms} quartos. Por apenas R$ ${property.price.toLocaleString('pt-BR')}, você pode viver com conforto e estilo. Agende sua visita hoje!`;

    res.json({ 
      description: generatedText,
      imageAnalyses: Array.isArray(imageAnalyses) ? imageAnalyses.slice(0, 3) : [], // Retorna análise das 3 primeiras imagens
      qualityScore: imageAnalyses[0]?.qualityScore?.overall || 7.5,
      marketingRecommendations: imageAnalyses[0]?.commercialRecs || {},
      strengths: imageAnalyses[0]?.strengths || [],
      improvements: imageAnalyses[0]?.improvements || [],
      confidence: imageAnalyses[0]?.confidence || 0.85
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const generateSalesCoach = async (req, res) => {
  try {
    const {
      leadStatus = 'novo',
      channel = 'whatsapp',
      objection = 'avaliando',
      tone = 'consultivo'
    } = req.body || {};

    // Respostas mockadas — substituir por chamada real de IA quando disponível
    const opening = tone === 'consultivo'
      ? 'Oi, tudo bem? Vi que você se interessou pelo imóvel e quero te ajudar a decidir com total clareza.'
      : 'Olá! Vamos direto ao ponto: achei um imóvel alinhado ao que você busca.';

    const objectionMap = {
      preco: 'Entendo a preocupação com o investimento. Podemos comparar com opções similares e mostrar como esse imóvel se posiciona em valor e potencial de revenda.',
      tempo: 'Posso organizar uma visita rápida ou um tour virtual para você decidir sem perder tempo. Qual horário funciona melhor?',
      avaliando: 'Posso te enviar um comparativo simples com prós e contras de cada opção para facilitar sua decisão. Prefere receber em PDF ou no WhatsApp?'
    };

    const channelHints = {
      whatsapp: 'Mensagem curta, clara e com CTA único. Inclua um áudio curto se possível.',
      email: 'Assunto objetivo, 3 parágrafos curtos e CTA único. Inclua link para agenda.',
      ligacao: 'Abra com contexto, valide tempo disponível (2-3 min) e confirme permissão para seguir.'
    };

    const response = {
      message: 'Coaching gerado com sucesso',
      coaching: {
        leadStatus,
        channel,
        tone,
        script: {
          abertura: opening,
          descoberta: 'Quais critérios são essenciais pra você? Localização, metragem, vaga, área de lazer? Isso me ajuda a filtrar melhor.',
          valor: 'Posso mostrar a faixa de mercado e onde essa unidade se encaixa. Se fizer sentido, avaliamos negociação ou alternativas na mesma torre.',
          urgencia: 'Há alguma data limite ou evento que torne a mudança mais urgente? Posso adaptar o plano para isso.',
          fechamento: 'Posso agendar uma visita ou tour virtual? Tenho janelas hoje à tarde e amanhã de manhã. O que prefere?'
        },
        objeção: objectionMap[objection] || objectionMap.avaliando,
        canais: channelHints[channel] || channelHints.whatsapp,
        proximaAcao: 'Confirme um horário para visita/tour e envie um mini comparativo (2-3 opções) com CTA único.'
      }
    };

    res.json(response);
  } catch (error) {
    console.error('Erro ao gerar coaching de vendas:', error);
    res.status(500).json({ message: 'Erro ao gerar coaching de vendas', error: error.message });
  }
};

module.exports = { generatePropertyDescription, analyzePropertyImage, generateSalesCoach };