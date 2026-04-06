/**
 * backend/middleware/planGuard.js
 *
 * Middleware de controle de acesso por plano de assinatura.
 * Bloqueia features premium para usuários no plano free/trial expirado.
 *
 * Uso: router.post('/ai/chat', planGuard('pro'), aiController.chat)
 */

const PLAN_HIERARCHY = ['free', 'pro', 'business', 'enterprise'];

const PLAN_LIMITS = {
  free: {
    maxProperties: 20,
    maxClients: 50,
    features: ['properties', 'clients', 'pipeline', 'tasks'],
  },
  pro: {
    maxProperties: 200,
    maxClients: 500,
    features: ['properties', 'clients', 'pipeline', 'tasks', 'proposals', 'analytics', 'ai'],
  },
  business: {
    maxProperties: 2000,
    maxClients: 5000,
    features: [
      'properties', 'clients', 'pipeline', 'tasks', 'proposals',
      'analytics', 'ai', 'team', 'gamification', 'market-analysis',
    ],
  },
  enterprise: {
    maxProperties: Infinity,
    maxClients: Infinity,
    features: ['*'], // todas as features
  },
};

/**
 * Cria middleware que exige plano mínimo para acessar uma rota.
 * @param {string} requiredPlan - Plano mínimo necessário ('pro', 'business', 'enterprise')
 * @returns {Function} Express middleware
 */
export const planGuard = (requiredPlan) => (req, res, next) => {
  const user = req.user;
  if (!user) return res.status(401).json({ error: 'Não autenticado' });

  // Admin sempre passa
  if (user.role === 'admin') return next();

  const userPlan = user.plan || 'free';

  // Verificar trial expirado
  if (user.trialEndsAt && new Date(user.trialEndsAt) < new Date() && userPlan === 'free') {
    return res.status(402).json({
      error: 'Seu período de trial expirou',
      upgradeUrl: `${process.env.APP_URL}/subscription`,
      requiredPlan,
    });
  }

  const userPlanIndex = PLAN_HIERARCHY.indexOf(userPlan);
  const requiredPlanIndex = PLAN_HIERARCHY.indexOf(requiredPlan);

  if (userPlanIndex < requiredPlanIndex) {
    return res.status(402).json({
      error: `Esta funcionalidade requer o plano ${requiredPlan} ou superior`,
      currentPlan: userPlan,
      requiredPlan,
      upgradeUrl: `${process.env.APP_URL}/subscription`,
    });
  }

  next();
};

/**
 * Middleware que verifica limite de recursos do plano.
 * @param {string} resource - 'properties' | 'clients'
 * @returns {Function} Express middleware
 */
export const resourceLimitGuard = (resource) => async (req, res, next) => {
  const user = req.user;
  const plan = user?.plan || 'free';
  const limits = PLAN_LIMITS[plan];

  if (!limits) return next();

  const limitKey = resource === 'properties' ? 'maxProperties' : 'maxClients';
  const limit = limits[limitKey];

  if (limit === Infinity) return next();

  // Contar recursos existentes do usuário
  const Model = resource === 'properties'
    ? (await import('../models/property.js')).default
    : (await import('../models/client.js')).default;

  const count = await Model.countDocuments({ agentId: user.id });

  if (count >= limit) {
    return res.status(402).json({
      error: `Limite de ${limit} ${resource} atingido no plano ${plan}`,
      currentCount: count,
      limit,
      upgradeUrl: `${process.env.APP_URL}/subscription`,
    });
  }

  next();
};

export { PLAN_LIMITS };
