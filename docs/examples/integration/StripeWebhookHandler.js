/**
 * backend/integrations/StripeWebhookHandler.js
 *
 * Handler de webhooks do Stripe para o módulo de assinaturas.
 * Demonstra: segurança de webhook, idempotência e tratamento de eventos.
 *
 * Arquivo de rota relacionado: backend/routes/subscriptionRoutes.js
 */

import Stripe from 'stripe';
import Subscription from '../models/Subscription.js';
import User from '../models/user.js';
import { NotificationService } from '../services/NotificationService.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Mapa de handlers por tipo de evento
const EVENT_HANDLERS = {
  'customer.subscription.created': handleSubscriptionCreated,
  'customer.subscription.updated': handleSubscriptionUpdated,
  'customer.subscription.deleted': handleSubscriptionDeleted,
  'invoice.payment_succeeded': handlePaymentSucceeded,
  'invoice.payment_failed': handlePaymentFailed,
};

/**
 * Express route handler para receber webhooks do Stripe.
 * IMPORTANTE: Esta rota deve usar `express.raw()` (não JSON parser) para validar a assinatura.
 *
 * @example
 * // No subscriptionRoutes.js:
 * router.post('/webhooks/stripe',
 *   express.raw({ type: 'application/json' }),
 *   stripeWebhookHandler
 * );
 */
export async function stripeWebhookHandler(req, res) {
  const sig = req.headers['stripe-signature'];
  let event;

  // 1. Validar assinatura do webhook (segurança obrigatória)
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    console.error('❌ Webhook assinatura inválida:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // 2. Idempotência: verificar se evento já foi processado
  const alreadyProcessed = await Subscription.exists({ 'stripeEvents': event.id });
  if (alreadyProcessed) {
    console.log(`ℹ️ Evento ${event.id} já processado — ignorando`);
    return res.json({ received: true, skipped: true });
  }

  // 3. Rotear para handler específico
  const handler = EVENT_HANDLERS[event.type];
  if (handler) {
    try {
      await handler(event.data.object, event.id);
      console.log(`✅ Evento ${event.type} processado com sucesso`);
    } catch (err) {
      console.error(`❌ Erro ao processar evento ${event.type}:`, err);
      // Retornar 200 para evitar retry do Stripe em erros de negócio
      return res.status(200).json({ received: true, error: err.message });
    }
  } else {
    console.log(`ℹ️ Evento ${event.type} não tratado — ignorando`);
  }

  res.json({ received: true });
}

// --- Handlers de eventos ---

async function handleSubscriptionCreated(subscription, eventId) {
  const customerId = subscription.customer;
  const user = await User.findOne({ stripeCustomerId: customerId });
  if (!user) throw new Error(`Usuário não encontrado para customer ${customerId}`);

  const planNickname = subscription.items.data[0]?.price?.nickname || 'pro';

  await Subscription.findOneAndUpdate(
    { userId: user._id },
    {
      stripeSubscriptionId: subscription.id,
      status: subscription.status,
      plan: planNickname,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      $addToSet: { stripeEvents: eventId },
    },
    { upsert: true, new: true },
  );

  await User.findByIdAndUpdate(user._id, { plan: planNickname });
  console.log(`✅ Assinatura criada: ${user.email} → plano ${planNickname}`);
}

async function handleSubscriptionUpdated(subscription, eventId) {
  const planNickname = subscription.items.data[0]?.price?.nickname || 'pro';

  await Subscription.findOneAndUpdate(
    { stripeSubscriptionId: subscription.id },
    {
      status: subscription.status,
      plan: planNickname,
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      $addToSet: { stripeEvents: eventId },
    },
  );

  const sub = await Subscription.findOne({ stripeSubscriptionId: subscription.id });
  if (sub) {
    await User.findByIdAndUpdate(sub.userId, { plan: planNickname });
  }
}

async function handleSubscriptionDeleted(subscription, eventId) {
  const sub = await Subscription.findOneAndUpdate(
    { stripeSubscriptionId: subscription.id },
    {
      status: 'canceled',
      plan: 'free',
      $addToSet: { stripeEvents: eventId },
    },
    { new: true },
  );

  if (sub) {
    await User.findByIdAndUpdate(sub.userId, { plan: 'free' });
    console.log(`⚠️ Assinatura cancelada para userId ${sub.userId}`);
  }
}

async function handlePaymentSucceeded(invoice, eventId) {
  await Subscription.findOneAndUpdate(
    { stripeSubscriptionId: invoice.subscription },
    {
      lastPaymentAt: new Date(),
      status: 'active',
      $addToSet: { stripeEvents: eventId },
    },
  );
  console.log(`💰 Pagamento confirmado: invoice ${invoice.id}`);
}

async function handlePaymentFailed(invoice, eventId) {
  const sub = await Subscription.findOneAndUpdate(
    { stripeSubscriptionId: invoice.subscription },
    {
      status: 'past_due',
      $addToSet: { stripeEvents: eventId },
    },
    { new: true },
  );

  if (sub) {
    const user = await User.findById(sub.userId);
    if (user?.email) {
      // Enviar e-mail de cobrança falhada
      const { EmailNotificationService } = await import('./notifications/EmailNotificationService.js');
      const notifier = new NotificationService(null, new EmailNotificationService());
      await notifier.email.send({
        to: user.email,
        subject: '⚠️ Pagamento não processado — CorretorPRO',
        template: 'payment-failed',
        variables: {
          userName: user.name,
          updatePaymentUrl: `${process.env.APP_URL}/subscription/update-payment`,
        },
      });
    }
    console.log(`❌ Pagamento falhou para userId ${sub.userId}`);
  }
}
