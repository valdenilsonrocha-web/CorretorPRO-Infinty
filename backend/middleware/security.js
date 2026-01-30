const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const hpp = require('hpp');

/**
 * Rate Limiter - Previne DDoS e força bruta
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requisições por IP
  message: {
    error: 'Muitas requisições deste IP, tente novamente em 15 minutos',
    code: 'RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logSecurityEvent('RATE_LIMIT_EXCEEDED', req);
    res.status(429).json({
      error: 'Muitas requisições. Aguarde alguns minutos.',
      retryAfter: Math.ceil(req.rateLimit.resetTime / 1000)
    });
  }
});

/**
 * Rate Limiter mais restritivo para login
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Apenas 5 tentativas de login
  skipSuccessfulRequests: true,
  message: {
    error: 'Muitas tentativas de login. Conta temporariamente bloqueada.',
    code: 'AUTH_RATE_LIMIT'
  },
  handler: (req, res) => {
    logSecurityEvent('AUTH_RATE_LIMIT', req);
    res.status(429).json({
      error: 'Muitas tentativas de login. Tente novamente em 15 minutos.',
      retryAfter: Math.ceil(req.rateLimit.resetTime / 1000)
    });
  }
});

/**
 * Configuração do Helmet - Headers de segurança
 */
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'https://api.stripe.com'],
      fontSrc: ["'self'", 'data:'],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" },
  dnsPrefetchControl: { allow: false },
  frameguard: { action: 'deny' },
  hidePoweredBy: true,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  ieNoOpen: true,
  noSniff: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xssFilter: true
});

/**
 * Logging de eventos de segurança
 */
function logSecurityEvent(eventType, req, additionalData = {}) {
  const securityLog = {
    timestamp: new Date().toISOString(),
    eventType,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent'),
    path: req.path,
    method: req.method,
    userId: req.user?.userId || 'anonymous',
    ...additionalData
  };

  console.warn('[SECURITY]', JSON.stringify(securityLog));
  
  // Em produção, enviar para serviço de logging (Sentry, LogRocket, etc)
  if (process.env.NODE_ENV === 'production') {
    // TODO: Integrar com serviço de logging
    // Sentry.captureMessage(`Security Event: ${eventType}`, 'warning');
  }
}

/**
 * Middleware de validação de entrada
 */
const validateInput = (req, res, next) => {
  // Verifica tamanho do payload
  const contentLength = req.get('content-length');
  if (contentLength && parseInt(contentLength) > 10 * 1024 * 1024) { // 10MB
    logSecurityEvent('LARGE_PAYLOAD', req, { size: contentLength });
    return res.status(413).json({ error: 'Payload muito grande' });
  }

  // Verifica caracteres suspeitos em query params
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+=/i,
    /\$where/i,
    /\$regex/i
  ];

  const queryString = JSON.stringify(req.query);
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(queryString)) {
      logSecurityEvent('SUSPICIOUS_INPUT', req, { pattern: pattern.toString() });
      return res.status(400).json({ error: 'Entrada inválida detectada' });
    }
  }

  next();
};

/**
 * Middleware de proteção contra CSRF
 */
const csrfProtection = (req, res, next) => {
  // Em desenvolvimento, pular verificação CSRF
  if (process.env.NODE_ENV !== 'production') {
    return next();
  }

  // Verifica origin para requisições state-changing
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const origin = req.get('origin') || req.get('referer');
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://192.168.1.112:5173',
      'http://192.168.1.112:5174',
      process.env.FRONTEND_URL
    ].filter(Boolean);

    if (origin && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
      logSecurityEvent('CSRF_ATTEMPT', req, { origin });
      return res.status(403).json({ error: 'Origem não autorizada' });
    }
  }

  next();
};

/**
 * Middleware para prevenir HTTP Parameter Pollution
 */
const hppProtection = hpp({
  whitelist: ['tags', 'neighborhoods', 'propertyTypes'] // Parâmetros que podem ser arrays
});

/**
 * Middleware de sanitização customizado
 */
const sanitizeRequest = (req, res, next) => {
  // Sanitiza body
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  // Sanitiza query params
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  // Sanitiza params
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
};

/**
 * Função auxiliar para sanitizar objetos
 */
function sanitizeObject(obj) {
  if (typeof obj !== 'object' || obj === null) {
    return sanitizeString(obj);
  }

  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }

  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    const sanitizedKey = sanitizeString(key);
    sanitized[sanitizedKey] = sanitizeObject(value);
  }

  return sanitized;
}

/**
 * Função auxiliar para sanitizar strings
 */
function sanitizeString(str) {
  if (typeof str !== 'string') return str;

  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

/**
 * Middleware de auditoria
 */
const auditMiddleware = (req, res, next) => {
  const startTime = Date.now();

  // Captura a resposta
  const originalSend = res.send;
  res.send = function(data) {
    const duration = Date.now() - startTime;
    
    // Log de requisições sensíveis
    if (req.path.includes('/auth') || req.path.includes('/payment') || req.method === 'DELETE') {
      console.log('[AUDIT]', {
        timestamp: new Date().toISOString(),
        userId: req.user?.userId || 'anonymous',
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        ip: req.ip
      });
    }

    originalSend.call(this, data);
  };

  next();
};

module.exports = {
  apiLimiter,
  authLimiter,
  helmetConfig,
  validateInput,
  csrfProtection,
  hppProtection,
  sanitizeRequest,
  auditMiddleware,
  logSecurityEvent
};
