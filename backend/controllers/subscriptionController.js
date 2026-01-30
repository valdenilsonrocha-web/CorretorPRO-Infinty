const User = require('../models/user');
// const Stripe = require('stripe');
// const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const createCheckoutSession = async (req, res) => {
  const { plan } = req.body;

  // Simulação de criação de sessão
  // Na produção, aqui chamamos stripe.checkout.sessions.create({...})
  console.log(`Criando sessão de checkout para o plano: ${plan}`);

  res.json({
    sessionId: 'sess_simulada_12345',
    url: 'https://checkout.stripe.com/test-link-simulado'
  });
};

const webhookHandler = async (req, res) => {
  // Aqui o Stripe avisa que o pagamento foi feito
  console.log('Webhook do Stripe recebido');
  res.send({ received: true });
};

module.exports = { createCheckoutSession, webhookHandler };