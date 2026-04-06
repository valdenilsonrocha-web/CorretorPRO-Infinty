# 🏛️ SOLID — Princípios Aplicados ao CorretorPRO

Este documento demonstra como aplicar os cinco princípios SOLID no contexto do
CorretorPRO (Node.js/Express backend + React frontend).

---

## S — Single Responsibility Principle (SRP)
> *"Uma classe/módulo deve ter apenas uma razão para mudar."*

### ❌ Violação — Controller fazendo tudo
```javascript
// backend/controllers/clientController.js — PROBLEMA
export const createClient = async (req, res) => {
  // Validação
  if (!req.body.name || !req.body.phone) {
    return res.status(400).json({ error: 'Nome e telefone obrigatórios' });
  }

  // Lógica de negócio — lead scoring
  let score = 0;
  if (req.body.budget > 500000) score += 20;
  if (req.body.interactions?.length > 3) score += 15;

  // Persistência
  const client = await Client.create({ ...req.body, leadScore: score });

  // Notificação
  await sendEmail(req.body.email, 'Bem-vindo!', '...');

  // Resposta
  res.status(201).json(client);
};
```

### ✅ Correto — Separar responsabilidades
```javascript
// backend/validators/clientValidator.js — apenas validação
export const validateCreateClient = (data) => {
  const errors = [];
  if (!data.name?.trim()) errors.push('Nome é obrigatório');
  if (!data.phone?.match(/^\d{10,11}$/)) errors.push('Telefone inválido');
  return errors;
};

// backend/services/LeadScoringService.js — apenas pontuação
export class LeadScoringService {
  calculateInitialScore(clientData) {
    let score = 0;
    if (clientData.budget > 500000) score += 20;
    if (clientData.interactions?.length > 3) score += 15;
    return Math.min(score, 100);
  }
}

// backend/repositories/ClientRepository.js — apenas persistência
export class ClientRepository {
  async create(data) {
    return Client.create(data);
  }
  async findByAgent(agentId) {
    return Client.find({ agentId }).lean();
  }
}

// backend/services/NotificationService.js — apenas notificações
export class NotificationService {
  async sendWelcomeEmail(email) {
    await mailer.send({ to: email, subject: 'Bem-vindo!', template: 'welcome' });
  }
}

// backend/controllers/clientController.js — apenas orquestração
export const createClient = async (req, res) => {
  const errors = validateCreateClient(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const score = scoringService.calculateInitialScore(req.body);
  const client = await clientRepo.create({ ...req.body, leadScore: score });
  await notificationService.sendWelcomeEmail(req.body.email);

  res.status(201).json(client);
};
```

---

## O — Open/Closed Principle (OCP)
> *"Aberto para extensão, fechado para modificação."*

### ❌ Violação — if/else para cada tipo de portal
```javascript
// Problema: a cada novo portal, precisa modificar esta função
export const publishProperty = async (property, portal) => {
  if (portal === 'zap') {
    await zapAPI.post('/imoveis', formatForZap(property));
  } else if (portal === 'vivareal') {
    await vivarealAPI.post('/listings', formatForVivaReal(property));
  } else if (portal === 'olx') { // nova modificação — viola OCP
    await olxAPI.post('/ads', formatForOlx(property));
  }
};
```

### ✅ Correto — Strategy Pattern
```javascript
// backend/services/portals/IPortalAdapter.js
export class IPortalAdapter {
  async publish(property) {
    throw new Error('publish() deve ser implementado');
  }
  async unpublish(propertyId) {
    throw new Error('unpublish() deve ser implementado');
  }
}

// backend/services/portals/ZapAdapter.js
export class ZapAdapter extends IPortalAdapter {
  async publish(property) {
    const payload = this.#formatPayload(property);
    return zapAPI.post('/imoveis', payload);
  }
  #formatPayload(property) {
    return { titulo: property.title, preco: property.price, /* ... */ };
  }
}

// backend/services/portals/VivaRealAdapter.js
export class VivaRealAdapter extends IPortalAdapter {
  async publish(property) {
    return vivarealAPI.post('/listings', { name: property.title, /* ... */ });
  }
}

// Adicionar OLX não modifica nada existente — apenas estende
export class OlxAdapter extends IPortalAdapter {
  async publish(property) {
    return olxAPI.post('/ads', { /* ... */ });
  }
}

// backend/services/PortalPublisherService.js
export class PortalPublisherService {
  #adapters = new Map();

  register(name, adapter) {
    this.#adapters.set(name, adapter);
  }

  async publishTo(portalName, property) {
    const adapter = this.#adapters.get(portalName);
    if (!adapter) throw new Error(`Portal "${portalName}" não registrado`);
    return adapter.publish(property);
  }
}

// Uso — registro de portais
const publisher = new PortalPublisherService();
publisher.register('zap', new ZapAdapter());
publisher.register('vivareal', new VivaRealAdapter());
publisher.register('olx', new OlxAdapter()); // extensão sem modificação
```

---

## L — Liskov Substitution Principle (LSP)
> *"Subtipos devem ser substituíveis por seus tipos base."*

### ✅ Exemplo — Herança correta de controllers
```javascript
// backend/controllers/BaseController.js
export class BaseController {
  sendSuccess(res, data, statusCode = 200) {
    return res.status(statusCode).json({ success: true, data });
  }

  sendError(res, message, statusCode = 500) {
    return res.status(statusCode).json({ success: false, error: message });
  }

  async handleRequest(res, asyncFn) {
    try {
      await asyncFn();
    } catch (err) {
      console.error(err);
      this.sendError(res, err.message);
    }
  }
}

// backend/controllers/PropertyController.js
export class PropertyController extends BaseController {
  async getAll(req, res) {
    this.handleRequest(res, async () => {
      const properties = await propertyRepo.findByAgent(req.user.id);
      this.sendSuccess(res, properties); // usa método da base
    });
  }
}

// backend/controllers/ClientController.js
export class ClientController extends BaseController {
  async getAll(req, res) {
    this.handleRequest(res, async () => {
      const clients = await clientRepo.findByAgent(req.user.id);
      this.sendSuccess(res, clients); // mesma interface
    });
  }
}
```

---

## I — Interface Segregation Principle (ISP)
> *"Clientes não devem depender de interfaces que não usam."*

### ✅ Exemplo — Serviços de notificação segregados
```javascript
// Em vez de um serviço monolítico de notificações...

// backend/services/notifications/IEmailNotifier.js
export class IEmailNotifier {
  async sendEmail(to, subject, body) { /* ... */ }
}

// backend/services/notifications/IPushNotifier.js
export class IPushNotifier {
  async sendPush(userId, title, message) { /* ... */ }
}

// backend/services/notifications/ISmsNotifier.js
export class ISmsNotifier {
  async sendSms(phone, message) { /* ... */ }
}

// O GamificationService só precisa de push — não importa email nem SMS
import { IPushNotifier } from './notifications/IPushNotifier.js';

export class GamificationService {
  constructor(pushNotifier) { // depende apenas do que usa
    this.push = pushNotifier;
  }

  async awardBadge(userId, badge) {
    await Achievement.create({ userId, ...badge });
    await this.push.sendPush(userId, `🏅 Nova conquista!`, badge.name);
  }
}

// O FollowUpService só precisa de email e SMS
export class FollowUpService {
  constructor(emailNotifier, smsNotifier) {
    this.email = emailNotifier;
    this.sms = smsNotifier;
  }

  async sendReminder(client) {
    await this.email.sendEmail(client.email, 'Lembrete', '...');
    if (client.phone) await this.sms.sendSms(client.phone, 'Lembrete...');
  }
}
```

---

## D — Dependency Inversion Principle (DIP)
> *"Módulos de alto nível não devem depender de módulos de baixo nível. Ambos devem depender de abstrações."*

### ❌ Violação — Controller acoplado à implementação
```javascript
// PROBLEMA: Controller depende diretamente do Mongoose
import Client from '../models/client.js';
import nodemailer from 'nodemailer';

export const createClient = async (req, res) => {
  const client = await Client.create(req.body); // acoplado ao Mongoose
  const transporter = nodemailer.createTransport(/* ... */); // acoplado ao Nodemailer
  await transporter.sendMail(/* ... */);
  res.json(client);
};
```

### ✅ Correto — Injeção de dependências
```javascript
// backend/repositories/IClientRepository.js
export class IClientRepository {
  async create(data) { throw new Error('Não implementado'); }
  async findById(id) { throw new Error('Não implementado'); }
  async findByAgent(agentId) { throw new Error('Não implementado'); }
  async update(id, data) { throw new Error('Não implementado'); }
}

// backend/repositories/MongoClientRepository.js
export class MongoClientRepository extends IClientRepository {
  async create(data) { return Client.create(data); }
  async findById(id) { return Client.findById(id).lean(); }
  async findByAgent(agentId) { return Client.find({ agentId }).lean(); }
  async update(id, data) { return Client.findByIdAndUpdate(id, data, { new: true }); }
}

// backend/repositories/MockClientRepository.js (para testes)
export class MockClientRepository extends IClientRepository {
  constructor() { super(); this.data = []; }
  async create(data) { this.data.push({ _id: 'mock-id', ...data }); return this.data.at(-1); }
  async findById(id) { return this.data.find((c) => c._id === id) || null; }
  async findByAgent(agentId) { return this.data.filter((c) => c.agentId === agentId); }
}

// backend/services/ClientService.js — depende da abstração
export class ClientService {
  constructor(clientRepo, scoringService, notificationService) {
    this.repo = clientRepo;           // IClientRepository
    this.scoring = scoringService;    // LeadScoringService
    this.notify = notificationService; // IEmailNotifier
  }

  async createClient(data) {
    const score = this.scoring.calculateInitialScore(data);
    const client = await this.repo.create({ ...data, leadScore: score });
    await this.notify.sendWelcomeEmail(client.email);
    return client;
  }
}

// backend/container.js — composição de dependências
import { MongoClientRepository } from './repositories/MongoClientRepository.js';
import { MockClientRepository } from './repositories/MockClientRepository.js';
import { LeadScoringService } from './services/LeadScoringService.js';
import { EmailNotificationService } from './services/notifications/EmailNotificationService.js';
import { ClientService } from './services/ClientService.js';

const isTest = process.env.NODE_ENV === 'test';

export const clientRepo = isTest
  ? new MockClientRepository()
  : new MongoClientRepository();

export const clientService = new ClientService(
  clientRepo,
  new LeadScoringService(),
  new EmailNotificationService(),
);
```

---

## ⚛️ SOLID no Frontend — React

### SRP em Hooks
```jsx
// ❌ Componente com lógica de negócio inline
function ClientList() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { /* lógica de fetch */ }, []);
  // ... 200 linhas de JSX misturadas com lógica
}

// ✅ Hook dedicado para lógica de dados (SRP)
// frontend/src/hooks/useClients.js
export function useClients(agentId) {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const data = await clientService.getByAgent(agentId);
      setClients(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [agentId]);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  return { clients, loading, error, refetch: fetchClients };
}

// ✅ Componente apenas renderiza (SRP)
function ClientList() {
  const { clients, loading, error } = useClients(currentUser.id);

  if (loading) return <Spinner />;
  if (error) return <ErrorMessage message={error} />;
  return <ul>{clients.map((c) => <ClientCard key={c._id} client={c} />)}</ul>;
}
```

---

## 📋 Checklist SOLID — Code Review

Ao revisar um Pull Request, verificar:

- [ ] **SRP**: Cada arquivo/classe tem apenas uma responsabilidade?
- [ ] **OCP**: A mudança adiciona código sem modificar existente?
- [ ] **LSP**: Subclasses/extensões são compatíveis com o tipo base?
- [ ] **ISP**: Os módulos dependem apenas das interfaces que usam?
- [ ] **DIP**: Dependências são injetadas (não instanciadas internamente)?
- [ ] Controllers apenas orquestram, sem lógica de negócio?
- [ ] Services não importam diretamente modelos Mongoose?
- [ ] Hooks React são responsáveis apenas por uma fatia de estado?
