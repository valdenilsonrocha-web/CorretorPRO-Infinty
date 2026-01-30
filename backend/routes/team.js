const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');
const { authMiddleware } = require('../middleware/authMiddleware');

// Todas as rotas requerem autenticação
router.use(authMiddleware);

// Rota para listar usuários disponíveis (DEVE VIR ANTES DAS ROTAS COM :teamId)
router.get('/users/available', teamController.getAllAvailableUsers);

// Rotas de equipe
router.post('/', teamController.createTeam);
router.get('/my-team', teamController.getMyTeam);
router.get('/:teamId', teamController.getTeam);

// Rotas de membros
router.post('/:teamId/members', teamController.addMember);
router.delete('/:teamId/members/:userId', teamController.removeMember);
router.get('/:teamId/available-users', teamController.getAvailableUsers);

// Rotas de eventos
router.post('/:teamId/events', teamController.createEvent);
router.put('/:teamId/events/:eventId', teamController.updateEvent);
router.delete('/:teamId/events/:eventId', teamController.deleteEvent);

// Rotas de métricas
router.put('/:teamId/metrics', teamController.updateMetrics);

module.exports = router;
