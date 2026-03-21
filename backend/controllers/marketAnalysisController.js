const MarketAnalysis = require('../models/MarketAnalysis');
const Property = require('../models/Property');

/**
 * Análise completa de mercado imobiliário usando IA
 */
const marketAnalysisController = {
  /**
   * Gerar análise de mercado completa para um imóvel
   * POST /api/market-analysis/analyze
   */
  analyzeProperty: async (req, res) => {
    try {
      const {
        propertyId,
        address,
        bedrooms,
        bathrooms,
        area,
        price,
        propertyType, // 'new' ou 'used'
        condition,
        ageYears,
        amenities,
        region,
        zipCode,
      } = req.body;

      // Validar dados
      if (!propertyId || !area || !price || !region) {
        return res.status(400).json({
          error: 'Campos obrigatórios: propertyId, area, price, region',
        });
      }

      // Gerar análise simulada (integrar com OpenAI/Claude depois)
      const analysis = await generateMarketAnalysis({
        propertyId,
        address,
        bedrooms,
        bathrooms,
        area,
        price,
        propertyType,
        condition,
        ageYears,
        amenities,
        region,
        zipCode,
      });

      // Salvar análise no banco
      const marketAnalysis = new MarketAnalysis(analysis);
      await marketAnalysis.save();

      return res.status(200).json({
        msg: 'Análise de mercado gerada com sucesso',
        data: marketAnalysis,
      });
    } catch (err) {
      console.error('Erro ao analisar mercado:', err);
      return res.status(500).json({
        error: 'Erro ao gerar análise de mercado',
        details: err.message,
      });
    }
  },

  /**
   * Obter análise existente de uma propriedade
   * GET /api/market-analysis/:propertyId
   */
  getAnalysis: async (req, res) => {
    try {
      const { propertyId } = req.params;

      const analysis = await MarketAnalysis.findOne({
        propertyId,
      }).populate('propertyId');

      if (!analysis) {
        return res.status(404).json({
          error: 'Análise não encontrada',
        });
      }

      return res.status(200).json({
        data: analysis,
      });
    } catch (err) {
      console.error('Erro ao buscar análise:', err);
      return res.status(500).json({
        error: 'Erro ao buscar análise',
        details: err.message,
      });
    }
  },

  /**
   * Comparar múltiplas propriedades
   * POST /api/market-analysis/compare
   */
  compareProperties: async (req, res) => {
    try {
      const { propertyIds, region } = req.body;

      if (!propertyIds || propertyIds.length < 2) {
        return res.status(400).json({
          error: 'Mínimo 2 propriedades para comparar',
        });
      }

      const analyses = await MarketAnalysis.find({
        propertyId: { $in: propertyIds },
      });

      if (analyses.length === 0) {
        return res.status(404).json({
          error: 'Nenhuma análise encontrada',
        });
      }

      // Comparação
      const comparison = generateComparison(analyses);

      return res.status(200).json({
        msg: 'Comparação gerada',
        data: comparison,
      });
    } catch (err) {
      console.error('Erro ao comparar:', err);
      return res.status(500).json({
        error: 'Erro ao comparar propriedades',
        details: err.message,
      });
    }
  },

  /**
   * Gerar relatório de mercado por região
   * GET /api/market-analysis/region-report/:region
   */
  getRegionReport: async (req, res) => {
    try {
      const { region } = req.params;

      const analyses = await MarketAnalysis.find({ region });

      if (analyses.length === 0) {
        return res.status(404).json({
          error: 'Nenhuma análise encontrada para esta região',
        });
      }

      const report = generateRegionReport(analyses, region);

      return res.status(200).json({
        data: report,
      });
    } catch (err) {
      console.error('Erro ao gerar relatório:', err);
      return res.status(500).json({
        error: 'Erro ao gerar relatório',
        details: err.message,
      });
    }
  },

  /**
   * Atualizar análise
   * PUT /api/market-analysis/:analysisId
   */
  updateAnalysis: async (req, res) => {
    try {
      const { analysisId } = req.params;
      const updates = req.body;

      const analysis = await MarketAnalysis.findByIdAndUpdate(
        analysisId,
        { ...updates, updatedAt: new Date() },
        { new: true }
      );

      if (!analysis) {
        return res.status(404).json({
          error: 'Análise não encontrada',
        });
      }

      return res.status(200).json({
        msg: 'Análise atualizada',
        data: analysis,
      });
    } catch (err) {
      console.error('Erro ao atualizar:', err);
      return res.status(500).json({
        error: 'Erro ao atualizar análise',
        details: err.message,
      });
    }
  },

  /**
   * Deletar análise
   * DELETE /api/market-analysis/:analysisId
   */
  deleteAnalysis: async (req, res) => {
    try {
      const { analysisId } = req.params;

      await MarketAnalysis.findByIdAndDelete(analysisId);

      return res.status(200).json({
        msg: 'Análise deletada',
      });
    } catch (err) {
      console.error('Erro ao deletar:', err);
      return res.status(500).json({
        error: 'Erro ao deletar análise',
        details: err.message,
      });
    }
  },
};

/**
 * Gerar análise de mercado (IA simulada)
 */
function generateMarketAnalysis({
  propertyId,
  address,
  bedrooms,
  bathrooms,
  area,
  price,
  propertyType,
  condition,
  ageYears,
  amenities = [],
  region,
  zipCode,
}) {
  // Cálculos de mercado
  const pricePerSqm = Math.round(price / area);
  const regionAveragePricePerSqm = calculateRegionAverage(region, area);
  
  // Comparáveis simulados
  const comparables = generateComparables(
    propertyType,
    bedrooms,
    bathrooms,
    area,
    region,
    pricePerSqm
  );

  // Indicadores econômicos
  const economicIndicators = {
    regionGrowth: propertyType === 'new' ? 8.5 : 5.2,
    averageAbsorptionRate: propertyType === 'new' ? 15 : 12,
    inventoryMonths: 4.2,
    daysOnMarketAverage: propertyType === 'new' ? 45 : 60,
    priceAppreciationYearly: propertyType === 'new' ? 6.5 : 4.8,
  };

  // Avaliação do imóvel
  const propertyAssessment = {
    condition: condition || 'Bom',
    ageYears: ageYears || 0,
    qualityOfConstruction: getConstructionQuality(condition),
    renovationNeeds: getRemovationNeeds(ageYears, condition),
    parkingSpaces: 1,
    amenities: amenities || [],
  };

  // Fatores de valorização
  const appreciationFactors = {
    locationScore: calculateLocationScore(address, region),
    proximityToServices: 78,
    publicTransport: 82,
    schoolsAndEducation: 75,
    securityScore: 80,
    futureProjectsImpact: 'Positivo - Região em expansão',
  };

  // Análise competitiva
  const competitiveAnalysis = {
    competitorCount: Math.floor(Math.random() * 15) + 5,
    competitorsAveragePrice:
      price + Math.floor((Math.random() - 0.5) * 50000),
    marketPosition: price > regionAveragePricePerSqm * 1.1 ? 'Premium' : 'Mid-Range',
    competitiveAdvantages: getCompetitiveAdvantages(
      bedrooms,
      bathrooms,
      amenities,
      condition
    ),
    weaknesses: getWeaknesses(ageYears, condition),
  };

  // Preço sugerido
  const suggestedPrice = calculateSuggestedPrice(
    pricePerSqm,
    regionAveragePricePerSqm,
    propertyType,
    condition,
    ageYears,
    appreciationFactors
  );

  // Justificativa
  const justification = generateJustification(
    price,
    suggestedPrice,
    pricePerSqm,
    regionAveragePricePerSqm,
    competitiveAnalysis,
    propertyType,
    condition,
    appreciationFactors
  );

  // Resumo executivo
  const executiveSummary = generateExecutiveSummary(
    propertyType,
    bedrooms,
    bathrooms,
    area,
    price,
    suggestedPrice,
    region,
    condition
  );

  return {
    propertyId,
    region,
    zipCode,
    propertyType,
    confidence: 85 + Math.random() * 10,
    marketAnalysis: {
      suggestedPrice: Math.round(suggestedPrice),
      pricePerSqm,
      regionAveragePricePerSqm,
      priceRange: {
        min: Math.round(suggestedPrice * 0.9),
        max: Math.round(suggestedPrice * 1.1),
        average: Math.round(suggestedPrice),
      },
      comparables,
      economicIndicators,
      propertyAssessment,
      appreciationFactors,
      competitiveAnalysis,
      executiveSummary,
      justification,
      marketTrend: getMarketTrend(economicIndicators, propertyType),
      recomendations: generateRecommendations(
        pricePerSqm,
        regionAveragePricePerSqm,
        economicIndicators,
        propertyType
      ),
      sellerConsiderations: generateSellerConsiderations(
        suggestedPrice,
        price,
        propertyType,
        economicIndicators
      ),
    },
  };
}

/**
 * Funções auxiliares
 */

function calculateRegionAverage(region, area) {
  // Simulado - em produção, buscar do banco de dados
  const regionAverages = {
    'Zona Sul': 12500,
    'Zona Norte': 8500,
    'Zona Leste': 7500,
    'Zona Oeste': 6500,
    'Centro': 15000,
  };
  return regionAverages[region] || 10000;
}

function generateComparables(
  propertyType,
  bedrooms,
  bathrooms,
  area,
  region,
  pricePerSqm
) {
  const comparables = [];
  const count = Math.random() > 0.5 ? 4 : 5;

  for (let i = 0; i < count; i++) {
    const variance = (Math.random() - 0.5) * 0.3; // -15% a +15%
    comparables.push({
      propertyId: `PROP${i + 1}`,
      type: i % 2 === 0 ? 'sold' : 'listed',
      daysOnMarket: Math.floor(Math.random() * 120 + 15),
      soldPrice: Math.round(pricePerSqm * area * (1 + variance)),
      listedPrice: Math.round(pricePerSqm * area * (1 + variance * 1.15)),
      pricePerSqm: Math.round(pricePerSqm * (1 + variance)),
      similarity: Math.floor(Math.random() * 25 + 70),
      distanceKm: Math.random() * 2,
    });
  }

  return comparables;
}

function getConstructionQuality(condition) {
  const qualities = {
    Excelente: 'Construção de alta qualidade, acabamentos premium',
    Bom: 'Construção sólida, acabamentos padrão',
    Regular: 'Construção adequada, algumas melhorias possíveis',
    Ruim: 'Construção requer reformas significativas',
  };
  return qualities[condition] || 'Construção adequada';
}

function getRemovationNeeds(ageYears, condition) {
  if (!ageYears || ageYears === 0) return 'Nenhuma - Imóvel novo';
  if (ageYears > 30 && condition === 'Ruim') return 'Reformas extensivas necessárias';
  if (ageYears > 15) return 'Algumas reformas recomendadas';
  return 'Manutenção básica';
}

function calculateLocationScore(address, region) {
  return Math.floor(Math.random() * 25 + 70); // 70-95
}

function calculateSuggestedPrice(
  pricePerSqm,
  regionAveragePricePerSqm,
  propertyType,
  condition,
  ageYears,
  appreciationFactors
) {
  let multiplier = 1;

  // Ajuste por tipo de propriedade
  if (propertyType === 'new') multiplier += 0.08;

  // Ajuste por condição
  if (condition === 'Excelente') multiplier += 0.1;
  else if (condition === 'Regular') multiplier -= 0.05;
  else if (condition === 'Ruim') multiplier -= 0.15;

  // Ajuste por idade
  if (ageYears > 30) multiplier -= 0.08;
  else if (ageYears < 5) multiplier += 0.05;

  // Ajuste por localização
  const locationBonus =
    (appreciationFactors.locationScore / 100) * 0.15;
  multiplier += locationBonus;

  const avgPrice = regionAveragePricePerSqm;
  const suggestedPricePerSqm = avgPrice * multiplier;

  // Aplicar margem de segurança
  return suggestedPricePerSqm * 1.02;
}

function getMarketTrend(economicIndicators, propertyType) {
  if (propertyType === 'new') {
    return `Mercado em alta. Expectativa de crescimento de ${economicIndicators.priceAppreciationYearly}% ao ano`;
  }
  return `Mercado estável. Crescimento moderado de ${economicIndicators.priceAppreciationYearly}% ao ano`;
}

function getCompetitiveAdvantages(bedrooms, bathrooms, amenities, condition) {
  const advantages = [];

  if (bedrooms >= 4) advantages.push('Amplo espaço com múltiplos dormitórios');
  if (bathrooms >= 3) advantages.push('Múltiplos banheiros');
  if (condition === 'Excelente') advantages.push('Excelente estado de conservação');
  if (amenities.includes('piscina')) advantages.push('Piscina');
  if (amenities.includes('elevador'))
    advantages.push('Elevador - Conforto de acesso');
  if (amenities.includes('garagem')) advantages.push('Garagem protegida');

  return advantages.length > 0
    ? advantages
    : ['Propriedade bem localizada'];
}

function getWeaknesses(ageYears, condition) {
  const weaknesses = [];

  if (ageYears > 30) weaknesses.push('Idade avançada - possíveis reformas');
  if (condition === 'Regular')
    weaknesses.push('Requer alguns trabalhos de manutenção');
  if (condition === 'Ruim')
    weaknesses.push('Necessita reformas significativas');

  return weaknesses;
}

function generateRecommendations(
  pricePerSqm,
  regionAveragePricePerSqm,
  economicIndicators,
  propertyType
) {
  const recommendations = [];

  if (pricePerSqm > regionAveragePricePerSqm * 1.15) {
    recommendations.push(
      'Considerar redução de preço para acelerar venda'
    );
  }

  if (economicIndicators.daysOnMarketAverage > 60) {
    recommendations.push(
      'Investir em marketing agressivo para aumentar visibilidade'
    );
  }

  if (propertyType === 'new') {
    recommendations.push(
      'Destacar os benefícios da construção nova e garantias'
    );
  }

  recommendations.push('Realizar fotos profissionais e vídeo drone');
  recommendations.push('Destaque as características únicas da propriedade');

  return recommendations;
}

function generateJustification(
  currentPrice,
  suggestedPrice,
  pricePerSqm,
  regionAveragePricePerSqm,
  competitiveAnalysis,
  propertyType,
  condition,
  appreciationFactors
) {
  let justification = `O preço sugerido de R$ ${suggestedPrice.toLocaleString('pt-BR')} foi calculado com base em análise comparativa de mercado.\n\n`;

  justification += `**Análise de Comparáveis:**\n`;
  justification += `O preço por m² desta propriedade (R$ ${pricePerSqm}/m²) está ${
    pricePerSqm > regionAveragePricePerSqm ? 'acima' : 'abaixo'
  } da média regional (R$ ${regionAveragePricePerSqm}/m²).\n\n`;

  justification += `**Posicionamento no Mercado:**\n`;
  justification += `Existem aproximadamente ${competitiveAnalysis.competitorCount} propriedades similares no mercado, com preço médio de R$ ${competitiveAnalysis.competitorsAveragePrice.toLocaleString('pt-BR')}.\n\n`;

  justification += `**Fatores de Valorização:**\n`;
  justification += `- Score de Localização: ${appreciationFactors.locationScore}/100\n`;
  justification += `- Proximidade a Serviços: ${appreciationFactors.proximityToServices}/100\n`;
  justification += `- Transporte Público: ${appreciationFactors.publicTransport}/100\n\n`;

  justification += `**Perspectiva de Mercado:**\n`;
  justification += `${propertyType === 'new' ? 'Imóvels novos têm maior potencial de valorização' : 'Imóvel com potencial de valorização'} nesta região.\n\n`;

  if (competitiveAnalysis.competitiveAdvantages.length > 0) {
    justification += `**Vantagens Competitivas:**\n`;
    competitiveAnalysis.competitiveAdvantages.forEach((adv) => {
      justification += `- ${adv}\n`;
    });
    justification += '\n';
  }

  justification += `**Conclusão:**\n`;
  justification += `O preço sugerido oferece melhor competitividade no mercado, equilibrando o potencial de lucro do vendedor com a atratividade para compradores.`;

  return justification;
}

function generateExecutiveSummary(
  propertyType,
  bedrooms,
  bathrooms,
  area,
  currentPrice,
  suggestedPrice,
  region,
  condition
) {
  return `Análise de Mercado para ${propertyType === 'new' ? 'Imóvel Novo' : 'Imóvel Usado'} - ${bedrooms}Q ${bathrooms}B, ${area}m² em ${region}.\n\nO preço atual é de R$ ${currentPrice.toLocaleString('pt-BR')}, enquanto o preço de mercado sugerido é R$ ${suggestedPrice.toLocaleString('pt-BR')} (${
    suggestedPrice > currentPrice
      ? '+' + ((suggestedPrice / currentPrice - 1) * 100).toFixed(1)
      : '-' + ((1 - suggestedPrice / currentPrice) * 100).toFixed(1)
  }%). O imóvel está em estado ${condition} e apresenta boas oportunidades de valorização na região.`;
}

function generateSellerConsiderations(
  suggestedPrice,
  currentPrice,
  propertyType,
  economicIndicators
) {
  let considerations = `Para o vendedor:\n\n`;

  if (suggestedPrice > currentPrice) {
    const difference = suggestedPrice - currentPrice;
    considerations += `✓ O preço sugerido é R$ ${difference.toLocaleString('pt-BR')} (${((difference / currentPrice) * 100).toFixed(1)}%) **ACIMA** do preço atual.\n`;
    considerations += `✓ Baseado em análise de comparáveis e condições de mercado favoráveis.\n`;
  } else {
    const difference = currentPrice - suggestedPrice;
    considerations += `! O preço sugerido é R$ ${difference.toLocaleString('pt-BR')} (${((difference / currentPrice) * 100).toFixed(1)}%) **ABAIXO** do preço atual.\n`;
    considerations += `! Recomendação: Revisar preço para aumentar competitividade e agilizar venda.\n`;
  }

  considerations += `\nCom o preço sugerido:\n`;
  considerations += `- Tempo médio de venda: ${economicIndicators.daysOnMarketAverage} dias\n`;
  considerations += `- Taxa de absorção regional: ${economicIndicators.averageAbsorptionRate}%/mês\n`;
  considerations += `- Potencial de valorização anual: ${economicIndicators.priceAppreciationYearly}%\n`;

  return considerations;
}

function generateComparison(analyses) {
  const avgPrice = analyses.reduce(
    (sum, a) => sum + a.marketAnalysis.suggestedPrice,
    0
  ) / analyses.length;

  return {
    propertyCount: analyses.length,
    averagePrice: Math.round(avgPrice),
    properties: analyses.map((a) => ({
      id: a.propertyId,
      suggestedPrice: a.marketAnalysis.suggestedPrice,
      pricePerSqm: a.marketAnalysis.pricePerSqm,
      marketPosition: a.marketAnalysis.competitiveAnalysis.marketPosition,
    })),
    comparison: analyses.map((a) => ({
      id: a.propertyId,
      vsAverage: a.marketAnalysis.suggestedPrice - avgPrice,
      percentOfAverage: (
        (a.marketAnalysis.suggestedPrice / avgPrice) *
        100
      ).toFixed(1),
    })),
  };
}

function generateRegionReport(analyses, region) {
  const prices = analyses.map((a) => a.marketAnalysis.suggestedPrice);
  const avgPrice = prices.reduce((a, b) => a + b) / prices.length;
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  return {
    region,
    totalProperties: analyses.length,
    averagePrice: Math.round(avgPrice),
    priceRange: {
      min: minPrice,
      max: maxPrice,
      median: Math.round(prices.sort((a, b) => a - b)[
        Math.floor(prices.length / 2)
      ]),
    },
    averagePricePerSqm: Math.round(
      analyses.reduce(
        (sum, a) => sum + a.marketAnalysis.pricePerSqm,
        0
      ) / analyses.length
    ),
    marketTrends: {
      avgDaysOnMarket: Math.round(
        analyses.reduce(
          (sum, a) => sum + a.marketAnalysis.economicIndicators.daysOnMarketAverage,
          0
        ) / analyses.length
      ),
      avgAppreciation: (
        analyses.reduce(
          (sum, a) => sum + a.marketAnalysis.economicIndicators.priceAppreciationYearly,
          0
        ) / analyses.length
      ).toFixed(1),
    },
    propertyTypes: {
      new: analyses.filter((a) => a.propertyType === 'new').length,
      used: analyses.filter((a) => a.propertyType === 'used').length,
    },
  };
}

module.exports = marketAnalysisController;
