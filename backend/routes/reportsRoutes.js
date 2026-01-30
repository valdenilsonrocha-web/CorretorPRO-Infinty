const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

// Middleware de autenticação (comentado - ativar quando necessário)
// const authMiddleware = require('../middleware/authMiddleware');
// router.use(authMiddleware);

/**
 * POST /api/reports/cliente
 * Gera um relatório para cliente
 * Body: { propertyId, clientEmail, clientName, additionalNotes, userId }
 */
router.post('/cliente', reportController.generateClientReport);

/**
 * POST /api/reports/gerente
 * Gera um relatório para gerente/admin
 * Body: { clientId, dateRange, userId }
 */
router.post('/gerente', reportController.generateManagerReport);

/**
 * POST /api/reports/construtora
 * Gera um relatório para construtora/incorporadora
 * Body: { empresaId, propertyType, period, builderEmail, builderName, userId }
 */
router.post('/construtora', reportController.generateBuilderReport);

/**
 * POST /api/reports/analitico
 * Gera um relatório analítico completo
 * Body: { startDate, endDate, metrics, userId }
 */
router.post('/analitico', reportController.generateAnalyticsReport);

/**
 * GET /api/reports
 * Lista todos os relatórios do usuário
 * Query: ?type=cliente&status=pronto&userId=xxx
 */
router.get('/', reportController.getReports);

/**
 * GET /api/reports/:id
 * Obtém um relatório específico
 */
router.get('/:id', reportController.getReportById);

/**
 * POST /api/reports/:id/send
 * Envia um relatório por email/SMS
 */
router.post('/:id/send', reportController.sendReport);

/**
 * GET /api/reports/:id/export
 * Exporta um relatório em diferentes formatos
 * Query: ?format=pdf|excel|html|docx
 */
router.get('/:id/export', reportController.exportReport);

module.exports = router;
