const express = require('express');
const router = express.Router();
const { calculateLeadScore } = require('../controllers/predictiveAIController');

// Importar middleware de auth quando tiver
// const { protect } = require('../middleware/authMiddleware');

router.get('/lead-score/:id', calculateLeadScore);

module.exports = router;
