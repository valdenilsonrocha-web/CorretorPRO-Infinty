const mongoose = require('mongoose');

const marketAnalysisSchema = new mongoose.Schema({
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true,
  },
  region: {
    type: String,
    required: true,
  },
  zipCode: String,
  
  // Análise de mercado
  marketAnalysis: {
    suggestedPrice: Number,
    pricePerSqm: Number,
    regionAveragePricePerSqm: Number,
    priceRange: {
      min: Number,
      max: Number,
      average: Number,
    },
    
    // Comparáveis
    comparables: [{
      propertyId: String,
      type: String, // 'sold', 'listed'
      daysOnMarket: Number,
      soldPrice: Number,
      listedPrice: Number,
      pricePerSqm: Number,
      similarity: Number, // 0-100
      distanceKm: Number,
    }],
    
    // Indicadores econômicos
    economicIndicators: {
      regionGrowth: Number, // percentual
      averageAbsorptionRate: Number, // % de vendas/mês
      inventoryMonths: Number, // meses de estoque
      daysOnMarketAverage: Number,
      priceAppreciationYearly: Number, // % ao ano
    },
    
    // Avaliação do imóvel
    propertyAssessment: {
      condition: String, // 'Excelente', 'Bom', 'Regular', 'Ruim'
      ageYears: Number,
      qualityOfConstruction: String,
      renovationNeeds: String,
      parkingSpaces: Number,
      amenities: [String],
    },
    
    // Fatores de valorização
    appreciationFactors: {
      locationScore: Number, // 0-100
      proximityToServices: Number, // 0-100
      publicTransport: Number, // 0-100
      schoolsAndEducation: Number, // 0-100
      securityScore: Number, // 0-100
      futureProjectsImpact: String,
    },
    
    // Análise comparativa
    competitiveAnalysis: {
      competitorCount: Number,
      competitorsAveragePrice: Number,
      marketPosition: String, // 'Premium', 'Mid-Range', 'Below Average'
      competitiveAdvantages: [String],
      weaknesses: [String],
    },
    
    // Relatório textual
    executiveSummary: String,
    justification: String, // Motivos do preço sugerido
    marketTrend: String,
    recomendations: [String],
    sellerConsiderations: String,
  },
  
  // Histórico de análises
  analysisHistory: [{
    date: Date,
    price: Number,
    confidence: Number,
  }],
  
  // Metadados
  propertyType: String, // 'new', 'used'
  confidence: Number, // 0-100
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('MarketAnalysis', marketAnalysisSchema);
