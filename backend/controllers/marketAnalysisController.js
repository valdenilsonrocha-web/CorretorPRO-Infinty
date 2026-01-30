const MarketAnalysis = require('../models/MarketAnalysis');
const Property = require('../models/property');

// OpenAI Integration (comentado - ativar quando adicionar OPENAI_API_KEY)
// const axios = require('axios');

/**
 * Análise completa de mercado imobiliário usando IA
 */
const marketAnalysisController = {
  /**
   * Analisar imagens de propriedade com OpenAI Vision
   * POST /api/market-analysis/analyze-images
   * 
   * Extrai dados visuais da propriedade automaticamente:
   * - Condição geral do imóvel
   * - Qualidade de acabamentos
   * - Estado de conservação
   * - Potencial de valorização
   * - Recomendações fotográficas
   */
  analyzePropertyImages: async (req, res) => {
    try {
      const { propertyId, imageUrls, region, address } = req.body;

      if (!propertyId || !imageUrls || imageUrls.length === 0) {
        return res.status(400).json({
          error: 'Campos obrigatórios: propertyId, imageUrls (array)',
        });
      }

      if (imageUrls.length > 10) {
        return res.status(400).json({
          error: 'Máximo 10 imagens por análise',
        });
      }

      // Chamar OpenAI Vision para cada imagem
      const imageAnalyses = [];
      
      for (let i = 0; i < imageUrls.length; i++) {
        try {
          const analysis = await analyzeImageWithOpenAI(
            imageUrls[i],
            propertyId,
            i + 1,
            imageUrls.length
          );
          imageAnalyses.push(analysis);
        } catch (err) {
          console.error(`Erro ao analisar imagem ${i + 1}:`, err.message);
          imageAnalyses.push({
            imageIndex: i + 1,
            error: err.message,
            fallback: true,
          });
        }
      }

      // Consolidar análises
      const consolidatedAnalysis = consolidateImageAnalyses(
        imageAnalyses,
        propertyId,
        region,
        address
      );

      return res.status(200).json({
        msg: 'Análise de imagens concluída',
        data: consolidatedAnalysis,
      });
    } catch (err) {
      console.error('Erro ao analisar imagens:', err);
      return res.status(500).json({
        error: 'Erro ao analisar imagens',
        details: err.message,
      });
    }
  },

  /**
   * Gerar análise completa baseada em imagens
   * POST /api/market-analysis/full-analysis-from-images
   * 
   * Combina análise visual (imagens) com análise de mercado
   */
  fullAnalysisFromImages: async (req, res) => {
    try {
      const {
        propertyId,
        imageUrls,
        region,
        address,
        bedrooms,
        bathrooms,
        area,
        price,
        zipCode,
        propertyType,
      } = req.body;

      if (!propertyId || !imageUrls || imageUrls.length === 0) {
        return res.status(400).json({
          error: 'Campos obrigatórios: propertyId, imageUrls, region, address',
        });
      }

      // Analisar imagens
      const imageAnalysis = await analyzeMultipleImagesWithOpenAI(imageUrls);

      // Extrair dados da análise visual
      const extractedData = extractDataFromImageAnalysis(imageAnalysis);

      // Combinar com dados manuais se disponíveis
      const propertyData = {
        propertyId,
        address,
        bedrooms: bedrooms || extractedData.estimatedBedrooms,
        bathrooms: bathrooms || extractedData.estimatedBathrooms,
        area: area || extractedData.estimatedArea,
        price,
        propertyType: propertyType || extractedData.propertyType,
        condition: extractedData.condition,
        ageYears: extractedData.estimatedAge,
        amenities: extractedData.amenitiesDetected,
        region,
        zipCode,
      };

      // Gerar análise de mercado
      const marketAnalysis = generateMarketAnalysis(propertyData);
      
      // Adicionar análise de imagens
      marketAnalysis.marketAnalysis.imageAnalysis = imageAnalysis;
      marketAnalysis.marketAnalysis.extractedData = extractedData;

      // Salvar análise completa
      const savedAnalysis = new MarketAnalysis(marketAnalysis);
      await savedAnalysis.save();

      return res.status(200).json({
        msg: 'Análise completa gerada a partir das imagens',
        data: savedAnalysis,
      });
    } catch (err) {
      console.error('Erro ao gerar análise completa:', err);
      return res.status(500).json({
        error: 'Erro ao gerar análise',
        details: err.message,
      });
    }
  },

  /**
   * Receber análise de imagens em lote
   * POST /api/market-analysis/batch-analyze
   */
  batchAnalyzeImages: async (req, res) => {
    try {
      const { properties } = req.body;

      if (!Array.isArray(properties) || properties.length === 0) {
        return res.status(400).json({
          error: 'Enviar array de properties com imageUrls',
        });
      }

      const results = [];

      for (const property of properties) {
        try {
          const analysis = await analyzeMultipleImagesWithOpenAI(
            property.imageUrls
          );
          results.push({
            propertyId: property.propertyId,
            status: 'success',
            analysis,
          });
        } catch (err) {
          results.push({
            propertyId: property.propertyId,
            status: 'error',
            error: err.message,
          });
        }
      }

      return res.status(200).json({
        msg: `${results.filter(r => r.status === 'success').length}/${properties.length} análises concluídas`,
        data: results,
      });
    } catch (err) {
      console.error('Erro em análise em lote:', err);
      return res.status(500).json({
        error: 'Erro ao processar lote',
        details: err.message,
      });
    }
  },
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
      const { limit = 100, page = 1 } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const analyses = await MarketAnalysis.find({ region })
        .select('propertyId region sugestedPrice pricePerSquareMeter marketTrend appreciationFactors')
        .limit(parseInt(limit))
        .skip(skip)
        .lean(); // Use lean() para performance

      if (analyses.length === 0) {
        return res.status(404).json({
          error: 'Nenhuma análise encontrada para esta região',
        });
      }

      const total = await MarketAnalysis.countDocuments({ region });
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

/**
 * ============================================
 * INTEGRAÇÃO COM OPENAI VISION - FUNÇÕES AUXILIARES
 * ============================================
 */

/**
 * Analisar uma única imagem com OpenAI Vision
 * 
 * @param {string} imageUrl - URL da imagem
 * @param {string} propertyId - ID da propriedade
 * @param {number} imageIndex - Índice da imagem
 * @param {number} totalImages - Total de imagens
 * @returns {Promise<Object>} Análise da imagem
 */
async function analyzeImageWithOpenAI(
  imageUrl,
  propertyId,
  imageIndex = 1,
  totalImages = 1
) {
  try {
    // Verificar se API key está configurada
    if (!process.env.OPENAI_API_KEY) {
      console.warn('⚠️  OPENAI_API_KEY não configurada. Usando análise simulada.');
      return generateSimulatedImageAnalysis(propertyId, imageIndex, totalImages);
    }

    // Chamar OpenAI Vision API
    const response = await callOpenAIVision(imageUrl, propertyId, imageIndex);

    return {
      imageIndex,
      imageUrl,
      propertyId,
      timestamp: new Date(),
      analysis: parseOpenAIResponse(response),
    };
  } catch (err) {
    console.error(`Erro ao analisar imagem ${imageIndex}:`, err.message);
    
    // Fallback para análise simulada
    return generateSimulatedImageAnalysis(propertyId, imageIndex, totalImages);
  }
}

/**
 * Analisar múltiplas imagens em paralelo
 */
async function analyzeMultipleImagesWithOpenAI(imageUrls) {
  try {
    const promises = imageUrls.map((url, idx) =>
      analyzeImageWithOpenAI(url, `property_${Date.now()}`, idx + 1, imageUrls.length)
    );

    const analyses = await Promise.all(promises);
    return consolidateImageAnalyses(analyses);
  } catch (err) {
    console.error('Erro ao analisar múltiplas imagens:', err);
    throw err;
  }
}

/**
 * Chamada para OpenAI Vision API
 * 
 * Descomente quando tiver OPENAI_API_KEY configurada
 */
async function callOpenAIVision(imageUrl, propertyId, imageIndex) {
  // DESCOMENTE QUANDO OPENAI_API_KEY ESTIVER CONFIGURADA
  /*
  const axios = require('axios');

  const prompt = `Analise esta imagem de propriedade imobiliária (imagem ${imageIndex}) e forneça:
  
  1. **Tipo de Espaço**: Sala, cozinha, banheiro, dormitório, etc.
  2. **Condição Visual**: Excelente, Bom, Regular, Ruim
  3. **Qualidade de Acabamentos**: Piso, paredes, teto, portas
  4. **Iluminação Natural**: Excelente, Boa, Média, Fraca
  5. **Espaçamento/Dimensões**: Aparenta ser: Amplo, Médio, Compacto
  6. **Móveis/Decoração**: Presença de móveis, estado de conservação
  7. **Pontos Positivos**: Liste 3-5 características positivas
  8. **Pontos Negativos**: Liste 3-5 características a melhorar
  9. **Recomendações**: Para melhorar a venda/apresentação
  10. **Score de Qualidade**: 0-100
  
  Responda em JSON com estas chaves exatas.`;

  const response = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: imageUrl },
            },
            {
              type: 'text',
              text: prompt,
            },
          ],
        },
      ],
      max_tokens: 1000,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );

  return response.data.choices[0].message.content;
  */

  // Placeholder - remover quando OpenAI for integrado
  return generateSimulatedImageAnalysis(propertyId, imageIndex, 1);
}

/**
 * Gerar análise simulada (até OpenAI ser integrado)
 */
function generateSimulatedImageAnalysis(propertyId, imageIndex, totalImages) {
  const spaces = [
    'Sala de estar',
    'Cozinha',
    'Dormitório principal',
    'Banheiro',
    'Área de serviço',
    'Sala de jantar',
  ];
  const conditions = ['Excelente', 'Bom', 'Regular'];
  const lightings = ['Excelente', 'Boa', 'Média'];

  const space = spaces[imageIndex % spaces.length];
  const condition = conditions[Math.floor(Math.random() * conditions.length)];
  const lighting = lightings[Math.floor(Math.random() * lightings.length)];

  return {
    imageIndex,
    imageUrl: `https://placeholder.com/600x400?image=${imageIndex}`,
    propertyId,
    timestamp: new Date(),
    simulatedData: true,
    analysis: {
      spaceType: space,
      visualCondition: condition,
      finishingQuality: `${condition} - acabamentos bem preservados`,
      naturalLighting: lighting,
      spacing: 'Amplo',
      decorationState: 'Bem preservado',
      positivePoints: [
        'Espaço arejado',
        'Boa iluminação natural',
        'Acabamentos bem conservados',
        'Potencial de valorização',
      ],
      negativePoints: [
        'Poderia ter melhor decoração',
        'Pintura requer manutenção',
      ],
      recommendations: [
        'Fotos profissionais recomendadas',
        'Destaque a iluminação natural',
        'Considerar pequenas reformas',
      ],
      qualityScore: 75 + Math.floor(Math.random() * 20),
    },
  };
}

/**
 * Parse da resposta do OpenAI
 */
function parseOpenAIResponse(response) {
  try {
    // Se for JSON, parsear
    if (typeof response === 'string' && response.startsWith('{')) {
      return JSON.parse(response);
    }
    // Caso contrário, retornar como text
    return { rawText: response };
  } catch (err) {
    return { rawText: response };
  }
}

/**
 * Consolidar múltiplas análises de imagens
 */
function consolidateImageAnalyses(imageAnalyses, propertyId, region, address) {
  if (!imageAnalyses || imageAnalyses.length === 0) {
    return {
      totalImages: 0,
      analyses: [],
      summary: {},
    };
  }

  // Filtrar erros
  const successfulAnalyses = imageAnalyses.filter((a) => !a.error && a.analysis);

  // Calcular scores médios
  const qualityScores = successfulAnalyses
    .map((a) => a.analysis.qualityScore || 0)
    .filter((s) => s > 0);

  const avgQualityScore = qualityScores.length > 0
    ? Math.round(qualityScores.reduce((a, b) => a + b) / qualityScores.length)
    : 0;

  // Consolidar pontos positivos e negativos
  const allPositive = successfulAnalyses
    .flatMap((a) => a.analysis.positivePoints || []);
  const allNegative = successfulAnalyses
    .flatMap((a) => a.analysis.negativePoints || []);

  // Contar frequência
  const positiveFreq = countFrequency(allPositive);
  const negativeFreq = countFrequency(allNegative);

  // Top 5 mais frequentes
  const topPositive = Object.entries(positiveFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map((e) => e[0]);

  const topNegative = Object.entries(negativeFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map((e) => e[0]);

  return {
    propertyId,
    region,
    address,
    timestamp: new Date(),
    totalImages: imageAnalyses.length,
    successfulAnalyses: successfulAnalyses.length,
    analyses: imageAnalyses,
    summary: {
      averageQualityScore: avgQualityScore,
      overallCondition: getConditionFromScore(avgQualityScore),
      topPositivePoints: topPositive,
      topNegativePoints: topNegative,
      recommendedImprovements: generateImprovementRecommendations(
        topNegative,
        avgQualityScore
      ),
      readyForMarket: avgQualityScore >= 70,
      estimatedConditionLevel:
        avgQualityScore >= 85
          ? 'Excelente'
          : avgQualityScore >= 70
            ? 'Bom'
            : avgQualityScore >= 50
              ? 'Regular'
              : 'Ruim',
    },
  };
}

/**
 * Extrair dados estruturados da análise de imagens
 */
function extractDataFromImageAnalysis(imageAnalysis) {
  if (!imageAnalysis || !imageAnalysis.analyses) {
    return getDefaultExtractedData();
  }

  const analyses = imageAnalysis.analyses.filter((a) => a.analysis);

  // Estimar dados da propriedade
  const spaceTypes = analyses.map((a) => a.analysis.spaceType || '');
  const conditions = analyses.map((a) => a.analysis.visualCondition || 'Bom');

  return {
    estimatedBedrooms: spaceTypes.filter((s) => s.includes('Dormitório')).length || 2,
    estimatedBathrooms: spaceTypes.filter((s) => s.includes('Banheiro')).length || 1,
    estimatedArea: 100 + Math.random() * 100, // Simulado
    propertyType: 'used',
    condition: getMostFrequentCondition(conditions),
    estimatedAge: 10,
    amenitiesDetected: detectAmenities(analyses),
    spacesCaptured: [...new Set(spaceTypes)],
  };
}

/**
 * Funções auxiliares para consolidação
 */

function countFrequency(arr) {
  return arr.reduce((acc, item) => {
    acc[item] = (acc[item] || 0) + 1;
    return acc;
  }, {});
}

function getConditionFromScore(score) {
  if (score >= 85) return 'Excelente';
  if (score >= 70) return 'Bom';
  if (score >= 50) return 'Regular';
  return 'Ruim';
}

function getMostFrequentCondition(conditions) {
  const freq = countFrequency(conditions);
  return Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0] || 'Bom';
}

function generateImprovementRecommendations(negativePoints, qualityScore) {
  const recommendations = [];

  if (qualityScore < 50) {
    recommendations.push('Reformas substanciais recomendadas');
  } else if (qualityScore < 70) {
    recommendations.push('Melhorias de manutenção e acabamentos sugeridas');
  }

  if (negativePoints.includes('Pintura')) {
    recommendations.push('Repainta e acabamento de paredes');
  }

  if (negativePoints.includes('Piso')) {
    recommendations.push('Verificar condição e possível substituição do piso');
  }

  if (negativePoints.includes('Iluminação')) {
    recommendations.push('Melhorar iluminação natural e artificial');
  }

  return recommendations.length > 0
    ? recommendations
    : ['Manutenção básica recomendada'];
}

function detectAmenities(analyses) {
  const amenities = [];

  analyses.forEach((a) => {
    if (a.analysis.spaceType && a.analysis.spaceType.includes('Cozinha')) {
      amenities.push('cozinha');
    }
    if (a.analysis.spaceType && a.analysis.spaceType.includes('Piscina')) {
      amenities.push('piscina');
    }
    if (a.analysis.naturalLighting === 'Excelente') {
      amenities.push('boa_iluminacao');
    }
  });

  return [...new Set(amenities)];
}

function getDefaultExtractedData() {
  return {
    estimatedBedrooms: 2,
    estimatedBathrooms: 1,
    estimatedArea: 100,
    propertyType: 'used',
    condition: 'Bom',
    estimatedAge: 10,
    amenitiesDetected: [],
    spacesCaptured: [],
  };
}

module.exports = marketAnalysisController;
