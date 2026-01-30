const express = require('express');
const router = express.Router();
const {
  getOverview,
  getEstoque,
  getReservas,
  createReserva,
  updatePipeline,
  getPipeline,
  getBI,
  getMateriais,
  runSimulador,
  gerarProposta,
  webhookReserva,
} = require('../controllers/construtoraController');

router.get('/overview', getOverview);
router.get('/estoque', getEstoque);
router.get('/reservas', getReservas);
router.post('/reservas', createReserva);
router.get('/pipeline', getPipeline);
router.post('/pipeline', updatePipeline);
router.get('/bi', getBI);
router.get('/materiais', getMateriais);
router.post('/simulador', runSimulador);
router.post('/proposta', gerarProposta);
router.post('/webhook/reserva', webhookReserva);

module.exports = router;module.exports = router;
