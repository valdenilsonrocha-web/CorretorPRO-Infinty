const jwt = require('jsonwebtoken');
const { logSecurityEvent } = require('./security');

// Blacklist de tokens (em produção, usar Redis)
const tokenBlacklist = new Set();

// Cache de refresh tokens (em produção, usar Redis)
const refreshTokens = new Map();

/**
 * Gera Access Token (curta duração)
 */
function generateAccessToken(payload) {
  return jwt.sign(
    payload,
    process.env.JWT_SECRET,
    { 
      expiresIn: '15m', // 15 minutos
      issuer: 'corretorpro-api',
      audience: 'corretorpro-app'
    }
  );
}

/**
 * Gera Refresh Token (longa duração)
 */
function generateRefreshToken(payload) {
  const refreshToken = jwt.sign(
    { ...payload, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { 
      expiresIn: '7d', // 7 dias
      issuer: 'corretorpro-api'
    }
  );

  // Armazena refresh token
  refreshTokens.set(refreshToken, {
    userId: payload.userId,
    createdAt: Date.now()
  });

  return refreshToken;
}

/**
 * Middleware de autenticação aprimorado
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'Token não fornecido',
        code: 'NO_TOKEN'
      });
    }

    const token = authHeader.split(' ')[1];

    // Verifica se token está na blacklist
    if (tokenBlacklist.has(token)) {
      logSecurityEvent('BLACKLISTED_TOKEN_USED', req);
      return res.status(401).json({ 
        error: 'Token inválido',
        code: 'TOKEN_REVOKED'
      });
    }

    // Verifica token
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'corretorpro-api',
      audience: 'corretorpro-app'
    });

    // Verifica se não é refresh token sendo usado como access token
    if (decoded.type === 'refresh') {
      logSecurityEvent('REFRESH_TOKEN_MISUSE', req);
      return res.status(401).json({ 
        error: 'Token inválido',
        code: 'INVALID_TOKEN_TYPE'
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expirado',
        code: 'TOKEN_EXPIRED',
        expiredAt: error.expiredAt
      });
    }

    if (error.name === 'JsonWebTokenError') {
      logSecurityEvent('INVALID_TOKEN', req, { error: error.message });
      return res.status(401).json({ 
        error: 'Token inválido',
        code: 'INVALID_TOKEN'
      });
    }

    logSecurityEvent('AUTH_ERROR', req, { error: error.message });
    res.status(500).json({ error: 'Erro na autenticação' });
  }
};

/**
 * Middleware para verificar refresh token
 */
const verifyRefreshToken = (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ 
        error: 'Refresh token não fornecido',
        code: 'NO_REFRESH_TOKEN'
      });
    }

    // Verifica se refresh token está blacklisted
    if (tokenBlacklist.has(refreshToken)) {
      return res.status(401).json({ 
        error: 'Refresh token inválido',
        code: 'TOKEN_REVOKED'
      });
    }

    // Verifica se existe no cache
    if (!refreshTokens.has(refreshToken)) {
      return res.status(401).json({ 
        error: 'Refresh token não encontrado',
        code: 'TOKEN_NOT_FOUND'
      });
    }

    // Valida JWT
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    );

    if (decoded.type !== 'refresh') {
      return res.status(401).json({ 
        error: 'Token inválido',
        code: 'INVALID_TOKEN_TYPE'
      });
    }

    req.user = decoded;
    req.refreshToken = refreshToken;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      // Remove refresh token expirado
      refreshTokens.delete(req.body.refreshToken);
      return res.status(401).json({ 
        error: 'Refresh token expirado',
        code: 'REFRESH_TOKEN_EXPIRED'
      });
    }

    logSecurityEvent('REFRESH_TOKEN_ERROR', req, { error: error.message });
    res.status(401).json({ error: 'Refresh token inválido' });
  }
};

/**
 * Revoga token (adiciona à blacklist)
 */
function revokeToken(token) {
  tokenBlacklist.add(token);
  
  // Remove da blacklist após expiração (para economizar memória)
  setTimeout(() => {
    tokenBlacklist.delete(token);
  }, 15 * 60 * 1000); // 15 minutos
}

/**
 * Revoga refresh token
 */
function revokeRefreshToken(token) {
  refreshTokens.delete(token);
  tokenBlacklist.add(token);
  
  setTimeout(() => {
    tokenBlacklist.delete(token);
  }, 7 * 24 * 60 * 60 * 1000); // 7 dias
}

/**
 * Revoga todos os tokens de um usuário
 */
function revokeAllUserTokens(userId) {
  let revokedCount = 0;
  
  for (const [token, data] of refreshTokens.entries()) {
    if (data.userId === userId) {
      revokeRefreshToken(token);
      revokedCount++;
    }
  }

  return revokedCount;
}

/**
 * Limpa tokens expirados (executar periodicamente)
 */
function cleanupExpiredTokens() {
  const now = Date.now();
  const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 dias

  for (const [token, data] of refreshTokens.entries()) {
    if (now - data.createdAt > maxAge) {
      refreshTokens.delete(token);
    }
  }
}

// Limpa tokens expirados a cada hora
setInterval(cleanupExpiredTokens, 60 * 60 * 1000);

/**
 * Middleware opcional - permite acesso sem token
 */
const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
  } catch (error) {
    req.user = null;
  }

  next();
};

module.exports = {
  authMiddleware,
  verifyRefreshToken,
  generateAccessToken,
  generateRefreshToken,
  revokeToken,
  revokeRefreshToken,
  revokeAllUserTokens,
  optionalAuth
};
