# 💳 [TICKET-13] Assinaturas e Cobrança — Stripe + Planos Flexíveis

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🔴 **Alta**

## Descrição
Completar o módulo de assinaturas com integração Stripe robusta, planos flexíveis,
período de trial, gestão de inadimplência e portal do cliente.

## Contexto
Controllers: `backend/controllers/subscriptionController.js`.
Routes: `backend/routes/subscriptionRoutes.js`.
Model: `backend/models/Subscription.js`.
Scripts: `scripts/validate-stripe-config.js`, `scripts/test-stripe-complete.js`.

## Tarefas

### Backend
- [ ] Implementar planos no Stripe: Free (limite 20 imóveis), Pro, Business, Enterprise
- [ ] Endpoint `POST /api/subscriptions/checkout` — criar sessão de pagamento Stripe
- [ ] Endpoint `POST /api/subscriptions/portal` — portal do cliente Stripe
- [ ] Webhook `POST /api/webhooks/stripe` — processar eventos:
  - `customer.subscription.created`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `invoice.payment_failed`
  - `invoice.payment_succeeded`
- [ ] Lógica de bloqueio de features por plano (middleware `planGuard`)
- [ ] E-mail de lembrete de renovação (7 dias antes)
- [ ] E-mail de cobrança falhada com link para atualizar cartão
- [ ] Período de trial de 14 dias para novos cadastros

### Frontend
- [ ] Tela de planos com comparativo de features (`SubscriptionScreen.jsx`)
- [ ] Modal de upgrade bloqueando feature premium
- [ ] Banner "Seu trial expira em X dias"
- [ ] Botão "Gerenciar Assinatura" que redireciona para portal Stripe
- [ ] Histórico de faturas com download de NF

### Segurança
- [ ] Validar assinatura do webhook Stripe com `stripe-signature`
- [ ] Idempotência: não duplicar ações em webhook repetido

## Critérios de Aceite
- [ ] Trial de 14 dias ativo para novos usuários
- [ ] Downgrade bloqueia features premium imediatamente
- [ ] Webhook processado em < 5 segundos
- [ ] E-mail de cobrança falhada enviado em < 1 hora
- [ ] Portal do cliente Stripe abre corretamente

## Modelos de Dados Afetados
- `backend/models/Subscription.js` — adicionar `plan`, `trialEndsAt`, `stripeCustomerId`

## Referências
- Scripts: `scripts/validate-stripe-config.js`, `scripts/test-stripe-complete.js` (root), `backend/scripts/testStripeComplete.js` (backend)

## Estimativa
**8 story points** — 4-5 dias de desenvolvimento
