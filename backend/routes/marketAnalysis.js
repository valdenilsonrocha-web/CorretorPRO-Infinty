const express = require('express');
const marketAnalysisController = require('../controllers/marketAnalysisController');

const router = express.Router();

/**
 * Rotas de Análise de Mercado
 */

// POST - Gerar análise de mercado completa
router.post('/analyze', marketAnalysisController.analyzeProperty);

// GET - Obter análise de uma propriedade
router.get('/:propertyId', marketAnalysisController.getAnalysis);

// POST - Comparar múltiplas propriedades
router.post('/compare', marketAnalysisController.compareProperties);

// GET - Relatório de mercado por região
router.get('/region-report/:region', marketAnalysisController.getRegionReport);

// PUT - Atualizar análise
router.put('/:analysisId', marketAnalysisController.updateAnalysis);

// DELETE - Deletar análise
router.delete('/:analysisId', marketAnalysisController.deleteAnalysis);

/**
 * NOVAS ROTAS - Análise de Imagens com OpenAI Vision
 */

// POST - Analisar imagens de propriedade
router.post('/analyze-images', marketAnalysisController.analyzePropertyImages);

// POST - Análise completa a partir de imagens
router.post('/full-analysis-from-images', marketAnalysisController.fullAnalysisFromImages);

// POST - Análise em lote de múltiplas propriedades
router.post('/batch-analyze', marketAnalysisController.batchAnalyzeImages);

module.exports = router;
