// Rota de Auth com Fallback para Mock (sem MongoDB)
const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');
const { registerUserMock, loginUserMock } = require('../controllers/authControllerMock');
const mongoose = require('mongoose');

// Detecta se MongoDB está conectado
const isMongoConnected = () => mongoose.connection.readyState === 1;

// Middleware para escolher entre real ou mock
const authRoute = (realHandler, mockHandler) => {
  return async (req, res) => {
    if (isMongoConnected()) {
      return realHandler(req, res);
    } else {
      console.log('⚠️  MongoDB desconectado. Usando auth mock (em memória)');
      return mockHandler(req, res);
    }
  };
};

// Rotas
router.post('/register', authRoute(registerUser, registerUserMock));
router.post('/login', authRoute(loginUser, loginUserMock));

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    mongoConnected: isMongoConnected(),
    mode: isMongoConnected() ? 'MongoDB' : 'Mock (Em Memória)',
    message: isMongoConnected() 
      ? 'Autenticação com MongoDB'
      : '⚠️  Autenticação em memória (dados perdidos ao reiniciar)'
  });
});

module.exports = router;
