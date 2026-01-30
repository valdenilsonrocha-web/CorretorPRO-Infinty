const express = require('express');
const router = express.Router();
const { 
  registerUser, 
  loginUser, 
  refreshToken, 
  logoutUser, 
  changePassword 
} = require('../controllers/authController');
const { authMiddleware } = require('../middleware/jwtEnhanced');
const { validateUserRegistration } = require('../middleware/validation');

// Registro (com validação)
router.post('/register', validateUserRegistration, registerUser);

// Login
router.post('/login', loginUser);

// Refresh token
router.post('/refresh', refreshToken);

// Logout (requer autenticação)
router.post('/logout', authMiddleware, logoutUser);

// Trocar senha (requer autenticação)
router.post('/change-password', authMiddleware, changePassword);

module.exports = router;
