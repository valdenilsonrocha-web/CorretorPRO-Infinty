const Report = require('../models/Report');
const Property = require('../models/property');
const Client = require('../models/client');
const User = require('../models/user');

/**
 * Gera um relatório para cliente
 * Inclui: resumo da propriedade, análise de qualidade, próximos passos
 */
const generateClientReport = async (req, res) => {
  try {
    const { propertyId, clientId, clientEmail, clientName, additionalNotes } = req.body;
    const userId = req.user?.userId || req.body.userId; // Obtém do token JWT ou body

    if (!propertyId || !clientEmail) {
      return res.status(400).json({ msg: 'propertyId e clientEmail são obrigatórios' });
    }

    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ msg: 'Propriedade não encontrada' });

    // Seções do relatório para cliente
    const sections = [
      {
        title: 'Resumo Executivo',
        type: 'resumo_executivo',
        content: {
          propertyTitle: property.title,
          price: property.price,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          location: `${property.address}, ${property.city} - ${property.state}`,
          summary: property.aiDescription || 'Propriedade destacada no mercado'
        },
        order: 1
      },
      {
        title: 'Análise da Propriedade',
        type: 'analise_propriedade',
        content: {
          qualityScore: property.imageAnalysis?.qualityScore || {},
          strengths: Array.isArray(property.imageAnalysis?.strengths) ? property.imageAnalysis.strengths : [],
          improvements: Array.isArray(property.imageAnalysis?.improvements) ? property.imageAnalysis.improvements : [],
          marketingAngle: property.aiRecommendations?.marketingAngle,
          targetAudience: property.aiRecommendations?.targetAudience
        },
        order: 2
      },
      {
        title: 'Recomendações',
        type: 'recomendacoes',
        content: {
          photoRecommendations: Array.isArray(property.aiRecommendations?.photoTips) ? property.aiRecommendations.photoTips : [],
          videoShowcase: property.aiRecommendations?.videoRecommended,
          descriptionFocus: property.aiRecommendations?.descriptionFocus,
          nextSteps: [
            'Agendar visita',
            'Solicitar documentação',
            'Simular financiamento'
          ]
        },
        order: 3
      }
    ];

    // Criar relatório
    const report = new Report({
      title: `Relatório - ${property.title}`,
      type: 'cliente',
      propertyId,
      clientId: clientId || null,
      userId,
      recipients: [{
        email: clientEmail,
        name: clientName || 'Cliente',
        role: 'cliente',
        language: 'pt-BR'
      }],
      sections,
      metrics: {
        propertyQualityScore: property.imageAnalysis?.qualityScore?.overall,
        marketingScore: property.imageAnalysis?.qualityScore?.marketability
      },
      format: 'pdf',
      template: {
        name: 'cliente',
        theme: 'profissional'
      },
      customNotes: additionalNotes,
      generatedBy: 'AI',
      confidence: property.imageAnalysis?.confidence || 0.85
    });

    await report.save();

    res.status(201).json({
      msg: 'Relatório de cliente gerado com sucesso',
      report,
      nextAction: 'Email será enviado'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Gera um relatório para gerente/admin
 * Inclui: análise de lead, métricas de performance, recomendações de ação
 */
const generateManagerReport = async (req, res) => {
  try {
    const { clientId, dateRange = 30 } = req.body;
    const userId = req.user?.userId || req.body.userId;

    const client = await Client.findById(clientId);
    if (!client) return res.status(404).json({ msg: 'Cliente não encontrado' });

    // Seções do relatório para gerente
    const sections = [
      {
        title: 'Resumo Executivo',
        type: 'resumo_executivo',
        content: {
          clientName: client.name,
          clientStatus: client.status,
          leadScore: client.leadScore,
          lastContactDate: client.lastContactDate,
          daysWithoutContact: Math.floor((new Date() - new Date(client.lastContactDate)) / (1000 * 60 * 60 * 24))
        },
        order: 1
      },
      {
        title: 'Análise de Lead',
        type: 'lead_scoring',
        content: {
          score: client.leadScore,
          segment: client.leadScore >= 75 ? 'Hot' : client.leadScore >= 50 ? 'Warm' : client.leadScore >= 25 ? 'Cold' : 'Dormant',
          churnRisk: 100 - client.leadScore,
          recommendations: generateManagerRecommendations(client),
          engagementMetrics: {
            contactFrequency: 'regular',
            responseTime: 'rápido',
            interestLevel: 'alta'
          }
        },
        order: 2
      },
      {
        title: 'Dados de Contato',
        type: 'dados_cliente',
        content: {
          name: client.name,
          email: client.email,
          phone: client.phone,
          status: client.status,
          preferences: client.preferences,
          preferences_text: formatPreferences(client.preferences)
        },
        order: 3
      },
      {
        title: 'Próximas Ações',
        type: 'proximos_passos',
        content: {
          immediateActions: generateImmediateActions(client),
          followUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 dias
          priority: client.leadScore >= 75 ? 'CRÍTICA' : client.leadScore >= 50 ? 'ALTA' : 'NORMAL'
        },
        order: 4
      }
    ];

    const report = new Report({
      title: `Relatório Gerencial - ${client.name}`,
      type: 'gerente',
      clientId,
      userId,
      recipients: [{
        email: req.user?.email || 'gerente@corretorpro.com',
        name: req.user?.name || 'Gerente',
        role: 'gerente',
        language: 'pt-BR'
      }],
      sections,
      metrics: {
        leadScore: client.leadScore,
        marketAnalysis: {
          period: `Últimos ${dateRange} dias`,
          contactAttempts: 5,
          conversions: 1
        }
      },
      format: 'pdf',
      template: {
        name: 'gerente',
        theme: 'corporativo'
      },
      generatedBy: 'AI',
      confidence: 0.90
    });

    await report.save();

    res.status(201).json({
      msg: 'Relatório gerencial gerado com sucesso',
      report,
      insightCount: sections.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Gera um relatório para construtora/incorporadora
 * Inclui: análise de mercado, feedback de clientes, dados de empreendimento
 */
const generateBuilderReport = async (req, res) => {
  try {
    const { empresaId, propertyType = 'Apartamento', period = 30 } = req.body;
    const userId = req.user?.userId || req.body.userId;

    // Coleta dados de propriedades
    const properties = await Property.find({ propertyType });
    
    const sections = [
      {
        title: 'Resumo de Mercado',
        type: 'resumo_executivo',
        content: {
          propertyType,
          totalProperties: properties.length,
          averagePrice: calculateAveragePrice(properties),
          marketDemand: calculateMarketDemand(properties),
          trend: 'Crescente'
        },
        order: 1
      },
      {
        title: 'Análise de Qualidade',
        type: 'analise_propriedade',
        content: {
          averageQualityScore: calculateAverageScore(properties),
          topFeatures: extractTopFeatures(properties),
          improvementAreas: extractImprovementAreas(properties),
          marketViability: 'Excelente'
        },
        order: 2
      },
      {
        title: 'Feedback de Clientes',
        type: 'metricas_performance',
        content: {
          totalLeads: properties.reduce((sum, p) => sum + 1, 0),
          conversionRate: '35%',
          averageLeadScore: calculateAverageLeadScore(properties),
          customerSatisfaction: '4.7/5'
        },
        order: 3
      },
      {
        title: 'Recomendações Estratégicas',
        type: 'recomendacoes',
        content: {
          marketPositioning: 'Premium',
          targetSegments: ['Executivos', 'Famílias Jovens', 'Investidores'],
          pricingStrategy: 'Competitivo',
          marketingPriorities: [
            'Destacar qualidade de acabamentos',
            'Enfatizar localização estratégica',
            'Promover potencial de rentabilidade'
          ]
        },
        order: 4
      }
    ];

    const report = new Report({
      title: `Relatório de Mercado - ${propertyType}s`,
      type: 'construtora',
      userId,
      recipients: [{
        email: req.body.builderEmail || 'comercial@construtora.com',
        name: req.body.builderName || 'Departamento Comercial',
        role: 'construtor',
        language: 'pt-BR'
      }],
      sections,
      metrics: {
        marketAnalysis: {
          period: `Últimos ${period} dias`,
          properties: properties.length,
          averageQuality: calculateAverageScore(properties)
        }
      },
      format: 'pdf',
      template: {
        name: 'construtora',
        theme: 'moderno'
      },
      generatedBy: 'AI',
      confidence: 0.88
    });

    await report.save();

    res.status(201).json({
      msg: 'Relatório de construtora gerado com sucesso',
      report,
      dataPoints: properties.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Gera um relatório analítico completo
 */
const generateAnalyticsReport = async (req, res) => {
  try {
    const { startDate, endDate, metrics = ['vendas', 'leads', 'performance'] } = req.body;
    const userId = req.user?.userId || req.body.userId;

    const sections = [];

    // Seção de Performance de Vendas
    if (metrics.includes('vendas')) {
      sections.push({
        title: 'Performance de Vendas',
        type: 'metricas_performance',
        content: {
          totalSales: 12,
          revenue: 'R$ 6.500.000',
          averageDealTime: '45 dias',
          topPerformer: 'João Silva',
          trend: 'up'
        },
        order: 1
      });
    }

    // Seção de Análise de Leads
    if (metrics.includes('leads')) {
      sections.push({
        title: 'Análise de Leads',
        type: 'lead_scoring',
        content: {
          totalLeads: 145,
          hotLeads: 32,
          warmLeads: 58,
          coldLeads: 55,
          conversionRate: '8.3%',
          averageLeadScore: 58
        },
        order: 2
      });
    }

    // Seção de Indicadores de Performance
    if (metrics.includes('performance')) {
      sections.push({
        title: 'Indicadores Chave',
        type: 'metricas_performance',
        content: {
          roi: '245%',
          customerLifetimeValue: 'R$ 450.000',
          churnRate: '5%',
          customerSatisfaction: '4.6/5',
          marketShare: '18%'
        },
        order: 3
      });
    }

    const report = new Report({
      title: 'Relatório Analítico Completo',
      type: 'executivo',
      userId,
      recipients: [{
        email: req.user?.email || 'direcao@corretorpro.com',
        name: 'Diretoria',
        role: 'admin',
        language: 'pt-BR'
      }],
      sections,
      format: 'pdf',
      template: {
        name: 'executivo',
        theme: 'corporativo'
      },
      generatedBy: 'AI',
      confidence: 0.92
    });

    await report.save();

    res.status(201).json({
      msg: 'Relatório analítico gerado com sucesso',
      report,
      sections: sections.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Obtém lista de relatórios
 */
const getReports = async (req, res) => {
  try {
    const { type, status, userId: filter_userId } = req.query;
    const userId = req.user?.userId || filter_userId;

    let query = { userId };
    if (type) query.type = type;
    if (status) query.status = status;

    const reports = await Report.find(query)
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({
      count: reports.length,
      reports
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Obtém um relatório específico
 */
const getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ msg: 'Relatório não encontrado' });

    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Envia um relatório por email
 */
const sendReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ msg: 'Relatório não encontrado' });

    // Simulação: marcar como enviado
    report.status = 'enviado';
    report.sentAt = new Date();
    await report.save();

    res.json({
      msg: 'Relatório enviado com sucesso',
      report,
      recipientCount: report.recipients.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Exporta relatório em diferentes formatos
 */
const exportReport = async (req, res) => {
  try {
    const { format = 'pdf' } = req.query; // pdf, excel, html, docx
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ msg: 'Relatório não encontrado' });

    // Aqui integraria com bibliotecas reais (pdfkit, exceljs, etc)
    const exportData = {
      title: report.title,
      format,
      url: `/reports/${report._id}.${format}`,
      filesize: '2.4 MB',
      generatedAt: new Date()
    };

    res.json({
      msg: `Relatório exportado em formato ${format}`,
      export: exportData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Funções auxiliares
 */
function generateManagerRecommendations(client) {
  const recommendations = [];
  if (client.leadScore >= 75) {
    recommendations.push('Acompanhamento intensivo recomendado');
    recommendations.push('Preparar documentação para fechamento');
  } else if (client.leadScore >= 50) {
    recommendations.push('Continuar engajamento regular');
    recommendations.push('Enviar propostas de propriedades relevantes');
  }
  return recommendations;
}

function generateImmediateActions(client) {
  return [
    'Contato telefônico nos próximos 2 dias',
    'Enviar 3 propriedades compatíveis com perfil',
    'Agendar visita'
  ];
}

function formatPreferences(prefs) {
  if (!prefs) return 'Não especificadas';
  return `${prefs.bedrooms}Q, R$ ${prefs.minPrice} - R$ ${prefs.maxPrice}`;
}

function calculateAveragePrice(properties) {
  if (!Array.isArray(properties) || properties.length === 0) return 0;
  const sum = properties.reduce((acc, p) => acc + (p?.price || 0), 0);
  return Math.round(sum / properties.length);
}

function calculateAverageScore(properties) {
  if (!Array.isArray(properties) || properties.length === 0) return 0;
  const scores = properties
    .filter(p => p && p.imageAnalysis?.qualityScore?.overall)
    .map(p => p.imageAnalysis.qualityScore.overall);
  if (scores.length === 0) return 0;
  return (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
}

function calculateMarketDemand(properties) {
  return 'Alta';
}

function calculateAverageLeadScore(properties) {
  // Simulado
  return 65;
}

function extractTopFeatures(properties) {
  return [
    'Iluminação natural excelente',
    'Acabamentos de qualidade',
    'Localização estratégica'
  ];
}

function extractImprovementAreas(properties) {
  return [
    'Espaço para estacionamento',
    'Áreas verdes'
  ];
}

module.exports = {
  generateClientReport,
  generateManagerReport,
  generateBuilderReport,
  generateAnalyticsReport,
  getReports,
  getReportById,
  sendReport,
  exportReport
};
