const express = require('express');
const bannerController = require('../controllers/bannerController');

const router = express.Router();

/**
 * 📢 Rotas de Banners de Anunciantes
 */

// GET - Listar banners (público)
router.get('/', bannerController.listBanners);

// GET - Obter detalhes de um banner
router.get('/:bannerId', bannerController.getBanner);

// POST - Registrar visualização
router.post('/:bannerId/view', bannerController.recordView);

// POST - Registrar clique
router.post('/:bannerId/click', bannerController.recordClick);

/**
 * ROTAS ADMIN (requer autenticação admin)
 */

// POST - Criar novo banner
router.post('/admin/create', bannerController.createBanner);

// PUT - Atualizar banner
router.put('/admin/:bannerId', bannerController.updateBanner);

// PATCH - Ativar banner
router.patch('/admin/:bannerId/activate', bannerController.activateBanner);

// PATCH - Pausar banner
router.patch('/admin/:bannerId/pause', bannerController.pauseBanner);

// DELETE - Deletar banner
router.delete('/admin/:bannerId', bannerController.deleteBanner);

// GET - Estatísticas de banners
router.get('/admin/stats', bannerController.getBannerStats);

module.exports = router;
