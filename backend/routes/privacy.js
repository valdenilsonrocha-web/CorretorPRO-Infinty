const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { updateConsents, createRequest, listRequests } = require('../controllers/privacyController');

router.post('/consents', authMiddleware, updateConsents);
router.post('/requests', authMiddleware, createRequest);
router.get('/requests', authMiddleware, listRequests);

module.exports = router;
