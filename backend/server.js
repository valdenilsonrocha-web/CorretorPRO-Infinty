require('dotenv').config(); // Carrega as variáveis do .env
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Importar middlewares de segurança
const {
  apiLimiter,
  authLimiter,
  helmetConfig,
  validateInput,
  csrfProtection,
  hppProtection,
  sanitizeRequest,
  auditMiddleware
} = require('./middleware/security');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Conectar ao MongoDB com retry
let dbConnected = false;
const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    dbConnected = true;
    console.log('MongoDB conectado com sucesso!');
  } catch (err) {
    console.error('Erro ao conectar ao MongoDB:', err.message);
    console.log('Continuando sem banco de dados...');
  }
};

connectDB();

// Middleware CORS - Mais robusto
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? (process.env.CORS_ORIGIN || '').split(',').map(url => url.trim())
    : ['http://localhost:5173', 'http://localhost:5174', 'http://192.168.1.112:5173', 'http://192.168.1.112:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));

// === MIDDLEWARES DE SEGURANÇA ===

// Helmet - Configura headers HTTP seguros
app.use(helmetConfig);

// Rate Limiting - Previne DDoS
app.use('/api/', apiLimiter);

// Middleware para processar JSON (com limite de tamanho)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// HPP Protection - Previne HTTP Parameter Pollution
app.use(hppProtection);

// Validação de entrada
app.use(validateInput);

// CSRF Protection
app.use(csrfProtection);

// Sanitização customizada
app.use(sanitizeRequest);

// Auditoria de requisições
app.use(auditMiddleware);

// Importar rotas
const authRoutesFallback = require('./routes/authFallback'); // Com fallback para mock
const clientRoutes = require('./routes/clients');
const propertyRoutes = require('./routes/properties');
const aiRoutes = require('./routes/ai');
const predictiveAIRoutes = require('./routes/predictiveAI');
const teamRoutes = require('./routes/team');
const privacyRoutes = require('./routes/privacy');
const pushRoutes = require('./routes/push');
const reportsRoutes = require('./routes/reportsRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const construtoraRoutes = require('./routes/construtora');
const empreendimentosRoutes = require('./routes/empreendimentos');
const unidadesRoutes = require('./routes/unidades');
const marketAnalysisRoutes = require('./routes/marketAnalysis');
const bannerRoutes = require('./routes/banners');

// Usar rotas (com rate limiting extra em auth)
// Usa fallback: autenticação real se MongoDB conectado, mock em memória caso contrário
app.use('/api/auth', authLimiter, authRoutesFallback);
app.use('/api/clients', clientRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/predictive', predictiveAIRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/privacy', privacyRoutes);
app.use('/api/push', pushRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/construtora', construtoraRoutes);
app.use('/api/empreendimentos', empreendimentosRoutes);
app.use('/api/unidades', unidadesRoutes);
app.use('/api/market-analysis', marketAnalysisRoutes);
app.use('/api/banners', bannerRoutes);

// Rota de teste simples
app.get('/', (req, res) => {
  res.send('API do CorretorPro Infinity está funcionando!');
});

// Rota de teste CORS
app.get('/test-cors', (req, res) => {
  res.json({ message: 'CORS está funcionando!', timestamp: new Date() });
});

// Rota de status do DB
app.get('/status', (req, res) => {
  res.json({ 
    status: 'OK', 
    db: dbConnected ? 'Conectado' : 'Desconectado',
    port: PORT 
  });
});

// Iniciar o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});