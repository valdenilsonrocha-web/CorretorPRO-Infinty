const express = require('express');
const router = express.Router();
const { registerToken } = require('../controllers/pushController');
// const { authMiddleware } = require('../middleware/authMiddleware');

// Registrar token de push
router.post('/register', /* authMiddleware, */ registerToken);

module.exports = router;