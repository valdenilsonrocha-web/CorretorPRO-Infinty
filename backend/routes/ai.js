const express = require('express');
const router = express.Router();
const { calculateLeadScore } = require('../controllers/predictiveAIController');
const { generatePropertyDescription, generateSalesCoach } = require('../controllers/aiContentController');
// const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/lead-score/:id', calculateLeadScore);
router.get('/generate-description/:id', generatePropertyDescription);
router.post('/sales-coach', generateSalesCoach);

module.exports = router;
