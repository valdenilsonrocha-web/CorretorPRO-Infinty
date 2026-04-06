# 🗄️ Arquitetura de Banco de Dados — CorretorPRO

## Stack: MongoDB + Mongoose

Este documento descreve os schemas completos, índices, relações e boas práticas de
banco de dados para todos os módulos do CorretorPRO.

---

## 📐 Diagrama de Relações

```
User ─────── Team (M:1)
User ─────── Subscription (1:1)
User ─────── Activity[] (1:N)
User ─────── Notification[] (1:N)

Property ─── User (owner, agent) (M:1)
Property ─── Company (M:1)

Client ────── User (agent) (M:1)
Client ────── Interaction[] (1:N)

Deal ──────── Client (M:1)
Deal ──────── Property (M:1)
Deal ──────── User (agent) (M:1)

Empreendimento ── Unidade[] (1:N)
Empreendimento ── User (construtora) (M:1)
```

---

## 📋 Schemas Completos

### `user.js`
```javascript
const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: {
    type: String,
    enum: ['admin', 'manager', 'agent', 'viewer', 'construtora'],
    default: 'agent'
  },
  permissions: [{ module: String, actions: [String] }],
  teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
  companyId: { type: Schema.Types.ObjectId, ref: 'Company' },

  // MFA (TICKET-01)
  mfaSecret: { type: String, select: false },
  mfaEnabled: { type: Boolean, default: false },
  loginAttempts: { type: Number, default: 0 },
  lockedUntil: Date,

  // Gamificação (TICKET-10)
  points: { type: Number, default: 0 },
  level: { type: String, enum: ['iniciante','profissional','expert','master','lenda'], default: 'iniciante' },
  badges: [{ name: String, earnedAt: Date }],

  // Assinatura (TICKET-13)
  stripeCustomerId: String,
  plan: { type: String, enum: ['free','pro','business','enterprise'], default: 'free' },
  trialEndsAt: Date,

  avatar: String,
  phone: String,
  active: { type: Boolean, default: true },
  lastLoginAt: Date,
}, { timestamps: true });

// Índices
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ teamId: 1 });
userSchema.index({ role: 1, active: 1 });
```

---

### `property.js`
```javascript
const propertySchema = new Schema({
  title: { type: String, required: true, maxlength: 200 },
  description: String,
  type: { type: String, enum: ['apartamento','casa','comercial','terreno','sala','galpao'], required: true },
  transaction: { type: String, enum: ['venda','locacao','ambos'], required: true },
  price: { type: Number, required: true, min: 0 },
  area: { type: Number, required: true }, // m²
  bedrooms: Number,
  bathrooms: Number,
  parkingSpots: Number,
  iptuValue: Number,
  condoFee: Number,
  energyRating: { type: String, enum: ['A','B','C','D','E','F','G'] },

  // Endereço
  address: {
    street: String, number: String, complement: String,
    neighborhood: String, city: { type: String, required: true },
    state: String, zipCode: String,
  },

  // Geolocalização (TICKET-02)
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], index: '2dsphere' }, // [longitude, latitude]
  },

  // Mídia
  photos: [{ url: String, thumbnail: String, order: Number }],
  virtualTourUrl: String,

  // Portais (TICKET-02)
  portalIds: { zap: String, vivareal: String, olx: String },
  publishedAt: { zap: Date, vivareal: Date },

  // Relacionamentos
  agentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  companyId: { type: Schema.Types.ObjectId, ref: 'Company' },

  status: { type: String, enum: ['disponivel','reservado','vendido','alugado','inativo'], default: 'disponivel' },
  featured: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
}, { timestamps: true });

// Índices compostos para queries comuns
propertySchema.index({ location: '2dsphere' });
propertySchema.index({ city: 1, type: 1, transaction: 1, status: 1 });
propertySchema.index({ agentId: 1, status: 1 });
propertySchema.index({ price: 1, area: 1 });
propertySchema.index({ createdAt: -1 });
```

---

### `client.js`
```javascript
const interactionSchema = new Schema({
  type: { type: String, enum: ['call','whatsapp','email','visit','meeting','note'] },
  description: String,
  agentId: { type: Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

const clientSchema = new Schema({
  name: { type: String, required: true },
  email: String,
  phone: { type: String, required: true },
  cpf: String,
  rg: String,
  birthDate: Date,

  // Perfil de busca
  profile: {
    type: { type: String, enum: ['comprador','locatario','investidor'] },
    budget: { min: Number, max: Number },
    propertyTypes: [String],
    neighborhoods: [String],
    bedrooms: { min: Number, max: Number },
    area: { min: Number, max: Number },
  },

  // CRM (TICKET-03)
  leadScore: { type: Number, default: 0, min: 0, max: 100 },
  funnelStage: {
    type: String,
    enum: ['novo','qualificado','visita','proposta','negociacao','fechado','perdido'],
    default: 'novo',
  },
  segment: { type: String, enum: ['frio','morno','quente'], default: 'frio' },
  interactions: [interactionSchema],
  lastContactAt: Date,
  nextFollowUpAt: Date,

  // Análise de crédito
  creditScore: Number,
  monthlyIncome: Number,

  agentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  source: { type: String, enum: ['manual','portal','whatsapp','indicacao','site'] },
  active: { type: Boolean, default: true },
}, { timestamps: true });

clientSchema.index({ agentId: 1, funnelStage: 1 });
clientSchema.index({ leadScore: -1 });
clientSchema.index({ phone: 1 });
clientSchema.index({ 'profile.budget.max': 1, 'profile.propertyTypes': 1 });
```

---

### `Deal.js` (novo — TICKET-04)
```javascript
const dealSchema = new Schema({
  clientId: { type: Schema.Types.ObjectId, ref: 'Client', required: true },
  propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true },
  agentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  stage: {
    type: String,
    enum: ['prospeccao','qualificacao','visita','proposta','negociacao','fechado','perdido'],
    default: 'prospeccao',
  },
  stageHistory: [{
    stage: String, movedAt: Date, movedBy: { type: Schema.Types.ObjectId, ref: 'User' }
  }],
  value: { type: Number, required: true },
  commission: Number,
  probability: { type: Number, min: 0, max: 100 },
  expectedCloseDate: Date,
  closedAt: Date,
  lostReason: String,
  notes: String,
  lastActivityAt: Date, // Para SLA
}, { timestamps: true });

dealSchema.index({ agentId: 1, stage: 1 });
dealSchema.index({ expectedCloseDate: 1 });
dealSchema.index({ lastActivityAt: 1 }); // Para SLA cron
```

---

### `Notification.js` (novo — TICKET-14)
```javascript
const notificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['new_lead','deal_update','task_reminder','badge_earned','system','subscription'],
  },
  title: { type: String, required: true },
  message: String,
  data: Schema.Types.Mixed, // payload extra (ex: clientId, dealId)
  read: { type: Boolean, default: false },
  readAt: Date,
}, { timestamps: true });

notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 }); // TTL 30 dias
```

---

## 🔑 Estratégia de Índices

### Índices Críticos para Performance

```javascript
// backend/scripts/createIndexes.js — atualizar com:

// Propriedades
db.properties.createIndex({ location: '2dsphere' });
db.properties.createIndex({ agentId: 1, status: 1, createdAt: -1 });
db.properties.createIndex({ city: 1, type: 1, price: 1 });

// Clientes
db.clients.createIndex({ agentId: 1, funnelStage: 1, leadScore: -1 });
db.clients.createIndex({ nextFollowUpAt: 1 }); // para cron de follow-up

// Deals
db.deals.createIndex({ agentId: 1, stage: 1 });
db.deals.createIndex({ lastActivityAt: 1 }); // para SLA

// Notificações — TTL automático
db.notifications.createIndex({ createdAt: 1 }, { expireAfterSeconds: 2592000 });
```

---

## 🔒 Boas Práticas

### 1. Soft Delete (nunca deletar dados)
```javascript
// Em vez de deleteOne, usar:
await Client.findByIdAndUpdate(id, { active: false, deletedAt: new Date() });
```

### 2. Campos Sensíveis com `select: false`
```javascript
password: { type: String, select: false },
mfaSecret: { type: String, select: false },
creditScore: { type: Number, select: false },
```

### 3. Timestamps Automáticos
```javascript
// Sempre incluir em todos os schemas:
{ timestamps: true } // adiciona createdAt e updatedAt automaticamente
```

### 4. Validação no Schema
```javascript
email: {
  type: String,
  validate: {
    validator: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    message: 'E-mail inválido',
  },
},
price: { type: Number, min: [0, 'Preço não pode ser negativo'] },
```

### 5. Lean Queries para Leitura
```javascript
// Para listagens, usar .lean() para melhor performance
const properties = await Property.find(filter).lean().limit(20);
```

### 6. Transações para Operações Críticas
```javascript
const session = await mongoose.startSession();
session.startTransaction();
try {
  await Deal.create([dealData], { session });
  await Client.findByIdAndUpdate(clientId, { funnelStage: 'fechado' }, { session });
  await session.commitTransaction();
} catch (err) {
  await session.abortTransaction();
  throw err;
} finally {
  session.endSession();
}
```

---

## 📊 Estratégia de Backup

- **Diário**: `mongodump` às 02:00 AM (cron)
- **Retenção**: 7 dias de backups diários
- **Semanal**: Backup completo retido por 30 dias
- **Ponto de Restauração**: MongoDB Atlas com Point-in-Time Recovery (PITR)

```bash
# Backup manual
mongodump --uri="$MONGODB_URI" --out ./backup/$(date +%Y%m%d)

# Restore
mongorestore --uri="$MONGODB_URI" ./backup/20260130
```
