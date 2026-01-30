const express = require('express');
const router = express.Router();
const { createCheckoutSession, webhookHandler } = require('../controllers/subscriptionController');
const { authMiddleware } = require('../middleware/authMiddleware');router.post('/create-checkout-session', authMiddleware, createCheckoutSession);
router.post('/webhook', webhookHandler);module.exports = router;