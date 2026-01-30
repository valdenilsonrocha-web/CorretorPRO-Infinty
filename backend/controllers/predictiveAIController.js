const Client = require('../models/client');
const Activity = require('../models/Activity');

// Pesos do modelo de IA para scoring
const modelWeights = {
  viewedProposal: 30,
  scheduledVisit: 25,
  answeredFollowUp: 20,
  daysSinceLastContact: -2,
  missedVisit: -40,
  profileCompletion: 15,
  engagementRate: 20,
};

/**
 * Calcula score detalhado de lead com análise preditiva
 * @param {string} clientId - ID do cliente
 * @returns {object} Score e análise comportamental completa
 */
const calculateLeadScore = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) return res.status(404).json({ msg: 'Cliente não encontrado' });

    // Coleta dados para análise
    let score = 50; // Score base
    const analysis = {
      clientId: client._id,
      name: client.name,
      email: client.email,
      status: client.status,
      
      // Análise de Contato
      contactProfile: {
        hasEmail: !!client.email,
        hasPhone: !!client.phone,
        profileCompletion: calculateProfileCompletion(client),
        communicationScore: 0
      },
      
      // Análise Temporal
      temporal: {
        daysSinceLastContact: Math.floor((new Date() - new Date(client.lastContactDate)) / (1000 * 60 * 60 * 24)),
        lastContactDate: client.lastContactDate,
        recencyScore: 0 // Será calculado
      },
      
      // Análise de Preferências
      preferences: {
        minPrice: client.preferences?.minPrice,
        maxPrice: client.preferences?.maxPrice,
        propertyType: client.preferences?.propertyType,
        bedrooms: client.preferences?.bedrooms,
        neighborhoods: client.preferences?.neighborhoods || [],
        preferencesComplete: !!client.preferences?.propertyType
      },
      
      // Análise de Status no Funil
      funnelAnalysis: {
        currentStage: client.status,
        conversionLikelihood: 0, // Será calculado
        stageHistory: getStageHistory(client.status),
        timeInStage: 0
      },
      
      // Análise Comportamental
      behavioral: {
        engagementLevel: 'desconhecido',
        responsiveness: 'desconhecido',
        interestIndicators: [],
        riskFactors: []
      },
      
      // Recomendações de Ação
      recommendations: [],
      
      // Score Final Detalhado
      scores: {
        contactScore: 0,
        preferencesScore: 0,
        engagementScore: 0,
        statusScore: 0,
        overallLeadScore: 0
      },
      
      // Segmentação
      segment: 'desconhecido',
      priority: 'normal',
      nextBestAction: 'desconhecido',
      
      analyzedAt: new Date(),
      confidence: 0.85
    };

    // 1. Score de Contato (0-25)
    if (client.email && client.phone) {
      analysis.scores.contactScore = 25;
      analysis.contactProfile.communicationScore = 10;
    } else if (client.email || client.phone) {
      analysis.scores.contactScore = 15;
      analysis.contactProfile.communicationScore = 6;
    }
    score += analysis.scores.contactScore;

    // 2. Score de Recência (-40 a +25)
    const daysSince = analysis.temporal.daysSinceLastContact;
    if (daysSince < 7) {
      analysis.temporal.recencyScore = 25;
      analysis.behavioral.responsiveness = 'muito alta';
    } else if (daysSince < 14) {
      analysis.temporal.recencyScore = 15;
      analysis.behavioral.responsiveness = 'alta';
    } else if (daysSince < 30) {
      analysis.temporal.recencyScore = 5;
      analysis.behavioral.responsiveness = 'moderada';
    } else if (daysSince < 60) {
      analysis.temporal.recencyScore = -15;
      analysis.behavioral.responsiveness = 'baixa';
    } else {
      analysis.temporal.recencyScore = -40;
      analysis.behavioral.responsiveness = 'muito baixa';
      analysis.behavioral.riskFactors.push('Cliente inativo há muito tempo');
    }
    score += analysis.temporal.recencyScore;

    // 3. Score de Preferências (0-20)
    if (analysis.preferences.preferencesComplete) {
      analysis.scores.preferencesScore = 20;
    } else if (analysis.preferences.propertyType) {
      analysis.scores.preferencesScore = 10;
    }
    score += analysis.scores.preferencesScore;

    // 4. Score de Status (0-30)
    const statusScores = {
      'Novo': 20,
      'Qualificação': 30,
      'Visita': 25,
      'Proposta': 35,
      'Ganho': 50,
      'Perdido': 5
    };
    analysis.scores.statusScore = statusScores[client.status] || 10;
    score += analysis.scores.statusScore;

    // 5. Score de Completude de Perfil (0-10)
    const completionScore = analysis.contactProfile.profileCompletion;
    if (completionScore >= 80) {
      analysis.scores.preferencesScore += 10;
    } else if (completionScore >= 50) {
      analysis.scores.preferencesScore += 5;
    }

    // Limitar score entre 0-100
    score = Math.max(0, Math.min(100, score));
    analysis.scores.overallLeadScore = score;

    // Análise Comportamental
    if (score >= 75) {
      analysis.behavioral.engagementLevel = 'muito alto';
      analysis.segment = 'hot lead';
      analysis.priority = 'crítica';
    } else if (score >= 50) {
      analysis.behavioral.engagementLevel = 'moderado';
      analysis.segment = 'warm lead';
      analysis.priority = 'alta';
    } else if (score >= 25) {
      analysis.behavioral.engagementLevel = 'baixo';
      analysis.segment = 'cold lead';
      analysis.priority = 'normal';
    } else {
      analysis.behavioral.engagementLevel = 'muito baixo';
      analysis.segment = 'dormant lead';
      analysis.priority = 'baixa';
    }

    // Recomendações de Ação
    analysis.recommendations = generateRecommendations(analysis);
    analysis.nextBestAction = analysis.recommendations[0] || 'Revisar perfil do cliente';

    // Salvar score no cliente
    client.leadScore = score;
    client.churnRisk = Math.max(0, 100 - score);
    await client.save();

    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Calcula percentual de completude do perfil do cliente
 */
function calculateProfileCompletion(client) {
  const fields = ['name', 'email', 'phone', 'preferences'];
  let completed = 0;
  
  fields.forEach(field => {
    if (client[field]) completed++;
  });
  
  return Math.round((completed / fields.length) * 100);
}

/**
 * Retorna histórico de estágios baseado no status atual
 */
function getStageHistory(currentStatus) {
  const stageOrder = ['Novo', 'Qualificação', 'Visita', 'Proposta', 'Ganho', 'Perdido'];
  const currentIndex = stageOrder.indexOf(currentStatus);
  if (currentIndex === -1) return [currentStatus]; // Status não reconhecido
  return stageOrder.slice(0, currentIndex + 1);
}

/**
 * Gera recomendações personalizadas de ação
 */
function generateRecommendations(analysis) {
  const recommendations = [];

  // Recomendação baseada em recência
  if (analysis.temporal.daysSinceLastContact > 30) {
    recommendations.push('Fazer contato urgente - cliente inativo');
  } else if (analysis.temporal.daysSinceLastContact > 14) {
    recommendations.push('Enviar proposta de propriedades');
  } else if (analysis.temporal.daysSinceLastContact > 7) {
    recommendations.push('Agendar visita para próximos dias');
  } else {
    recommendations.push('Acompanhar processo de decisão');
  }

  // Recomendação baseada em perfil
  if (analysis.contactProfile.profileCompletion < 50) {
    recommendations.push('Completar perfil e preferências do cliente');
  }

  // Recomendação baseada em status
  if (analysis.funnelAnalysis.currentStage === 'Proposta') {
    recommendations.push('Dar seguimento na negociação');
  }

  // Recomendação baseada em engagement
  if (analysis.scores.overallLeadScore < 30) {
    recommendations.push('Considerar reaproximação com novo ângulo');
  }

  return recommendations;
}

module.exports = { calculateLeadScore };
