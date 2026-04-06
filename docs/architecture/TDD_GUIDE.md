# 🧪 TDD (Test-Driven Development) — Guia para CorretorPRO

## Por que TDD no CorretorPRO?

- **Confiança em refatorações** — testes garantem que mudanças não quebram funcionalidades
- **Documentação viva** — testes descrevem o comportamento esperado do sistema
- **Design melhor** — escrever testes primeiro força a criação de código desacoplado
- **Menos bugs em produção** — lógica crítica de negócio validada automaticamente

---

## 🏗️ Stack de Testes

### Backend (Node.js)
```json
{
  "devDependencies": {
    "jest": "^29.x",
    "supertest": "^6.x",
    "@jest/globals": "^29.x",
    "mongodb-memory-server": "^9.x"
  }
}
```

### Frontend (React)
```json
{
  "devDependencies": {
    "vitest": "^1.x",
    "@testing-library/react": "^14.x",
    "@testing-library/user-event": "^14.x",
    "@testing-library/jest-dom": "^6.x",
    "msw": "^2.x"
  }
}
```

---

## 🔴🟢🔵 O Ciclo Red-Green-Refactor

```
1. 🔴 RED    — Escrever um teste que FALHA (feature não existe)
2. 🟢 GREEN  — Escrever o MÍNIMO de código para o teste passar
3. 🔵 REFACTOR — Melhorar o código sem quebrar os testes
```

---

## 📁 Estrutura de Arquivos de Teste

```
backend/
  __tests__/
    unit/
      authController.test.js
      propertyController.test.js
      leadScoringService.test.js
      financingCalculator.test.js
    integration/
      auth.integration.test.js
      properties.integration.test.js
      deals.integration.test.js
    helpers/
      testDb.js         # MongoDB in-memory
      factories.js      # Criação de dados de teste
      mockUser.js       # Usuário autenticado mock

frontend/
  src/
    __tests__/
      components/
        LeadScoreBadge.test.jsx
        SupportAIChatWidget.test.jsx
      screens/
        FinancingSimulatorScreen.test.jsx
      hooks/
        usePlatform.test.js
      services/
        clientService.test.js
```

---

## 🧪 Exemplos de Testes Unitários — Backend

### `leadScoringService.test.js`
```javascript
import { describe, it, expect, beforeEach } from '@jest/globals';
import { LeadScoringService } from '../../services/LeadScoringService.js';

describe('LeadScoringService', () => {
  let service;

  beforeEach(() => {
    service = new LeadScoringService();
  });

  describe('calculateScore()', () => {
    it('deve retornar score 0 para cliente sem interações', () => {
      const client = { interactions: [], lastContactAt: null, profile: {} };
      expect(service.calculateScore(client)).toBe(0);
    });

    it('deve adicionar 5 pontos por cada interação recente (< 7 dias)', () => {
      const recentDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000); // 2 dias atrás
      const client = {
        interactions: [
          { createdAt: recentDate, type: 'call' },
          { createdAt: recentDate, type: 'visit' },
        ],
        lastContactAt: recentDate,
        profile: { budget: { max: 500000 }, propertyTypes: ['apartamento'] },
      };
      const score = service.calculateScore(client);
      expect(score).toBeGreaterThanOrEqual(10); // +5 por cada interação recente
    });

    it('deve reduzir score quando sem contato por mais de 2 semanas', () => {
      const oldDate = new Date(Date.now() - 21 * 24 * 60 * 60 * 1000); // 21 dias atrás
      const client = {
        interactions: [{ createdAt: oldDate, type: 'call' }],
        lastContactAt: oldDate,
        profile: {},
      };
      const score = service.calculateScore(client);
      expect(score).toBeLessThan(0); // penalização por inatividade
    });

    it('deve retornar score máximo de 100', () => {
      const recentDate = new Date();
      const client = {
        interactions: Array(30).fill({ createdAt: recentDate, type: 'call' }),
        lastContactAt: recentDate,
        profile: { budget: { max: 1000000 }, propertyTypes: ['apartamento'] },
      };
      expect(service.calculateScore(client)).toBeLessThanOrEqual(100);
    });
  });

  describe('getSegment()', () => {
    it('deve classificar como "quente" quando score >= 70', () => {
      expect(service.getSegment(75)).toBe('quente');
    });

    it('deve classificar como "morno" quando score entre 30 e 69', () => {
      expect(service.getSegment(50)).toBe('morno');
    });

    it('deve classificar como "frio" quando score < 30', () => {
      expect(service.getSegment(15)).toBe('frio');
    });
  });
});
```

---

### `financingCalculator.test.js`
```javascript
import { FinancingCalculatorService } from '../../services/FinancingCalculatorService.js';

describe('FinancingCalculatorService', () => {
  const calc = new FinancingCalculatorService();

  describe('Tabela PRICE', () => {
    it('deve calcular parcela fixa corretamente', () => {
      // Imóvel R$ 300.000, entrada R$ 60.000, 360 meses, taxa 0.8%/mês
      const result = calc.simulatePrice({
        propertyValue: 300000,
        entryValue: 60000,
        termMonths: 360,
        monthlyRate: 0.008,
      });

      expect(result.monthlyPayment).toBeCloseTo(1762.67, 0);
      expect(result.totalPaid).toBeGreaterThan(300000);
      expect(result.installments).toHaveLength(360);
      expect(result.installments[0].interest).toBeGreaterThan(result.installments[359].interest);    });

    it('deve lançar erro quando entrada é maior que o valor do imóvel', () => {
      expect(() =>
        calc.simulatePrice({ propertyValue: 200000, entryValue: 250000, termMonths: 360, monthlyRate: 0.008 })
      ).toThrow('Entrada não pode ser maior que o valor do imóvel');
    });
  });

  describe('Tabela SAC', () => {
    it('deve ter parcela decrescente ao longo do tempo', () => {
      const result = calc.simulateSAC({
        propertyValue: 300000,
        entryValue: 60000,
        termMonths: 360,
        monthlyRate: 0.008,
      });

      const firstPayment = result.installments[0].payment;
      const lastPayment = result.installments[359].payment;
      expect(firstPayment).toBeGreaterThan(lastPayment);
    });

    it('deve ter amortização constante', () => {
      const result = calc.simulateSAC({
        propertyValue: 300000,
        entryValue: 60000,
        termMonths: 360,
        monthlyRate: 0.008,
      });

      const amortizacoes = result.installments.map((i) => i.amortization);
      const allEqual = amortizacoes.every((a) => Math.abs(a - amortizacoes[0]) < 0.01);
      expect(allEqual).toBe(true);
    });
  });
});
```

---

## 🔗 Exemplos de Testes de Integração — Backend

### `auth.integration.test.js`
```javascript
import supertest from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import app from '../../server.js';

describe('Auth API Integration', () => {
  let mongod;
  let token;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  describe('POST /api/auth/register', () => {
    it('deve registrar um novo usuário com sucesso', async () => {
      const res = await supertest(app)
        .post('/api/auth/register')
        .send({ name: 'João Silva', email: 'joao@test.com', password: 'Senha@123' });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.email).toBe('joao@test.com');
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('deve rejeitar senha fraca', async () => {
      const res = await supertest(app)
        .post('/api/auth/register')
        .send({ name: 'Teste', email: 'teste@test.com', password: '123' });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/senha/i);
    });

    it('deve rejeitar e-mail duplicado', async () => {
      await supertest(app)
        .post('/api/auth/register')
        .send({ name: 'A', email: 'dup@test.com', password: 'Senha@123' });

      const res = await supertest(app)
        .post('/api/auth/register')
        .send({ name: 'B', email: 'dup@test.com', password: 'Senha@123' });

      expect(res.status).toBe(409);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeAll(async () => {
      await supertest(app)
        .post('/api/auth/register')
        .send({ name: 'Login Test', email: 'login@test.com', password: 'Senha@123' });
    });

    it('deve autenticar com credenciais corretas', async () => {
      const res = await supertest(app)
        .post('/api/auth/login')
        .send({ email: 'login@test.com', password: 'Senha@123' });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('accessToken');
      expect(res.body).toHaveProperty('refreshToken');
      token = res.body.accessToken;
    });

    it('deve bloquear após 5 tentativas inválidas', async () => {
      for (let i = 0; i < 5; i++) {
        await supertest(app)
          .post('/api/auth/login')
          .send({ email: 'login@test.com', password: 'errado' });
      }
      const res = await supertest(app)
        .post('/api/auth/login')
        .send({ email: 'login@test.com', password: 'Senha@123' });

      expect(res.status).toBe(423); // 423 Locked
    });
  });
});
```

---

## ⚛️ Exemplos de Testes — Frontend (React + Vitest)

### `LeadScoreBadge.test.jsx`
```jsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import LeadScoreBadge from '../../components/LeadScoreBadge';

describe('LeadScoreBadge', () => {
  it('deve renderizar badge vermelho para score < 30 (frio)', () => {
    render(<LeadScoreBadge score={15} />);
    const badge = screen.getByTestId('lead-score-badge');
    expect(badge).toHaveStyle({ backgroundColor: expect.stringContaining('red') });
    expect(screen.getByText('15')).toBeInTheDocument();
  });

  it('deve renderizar badge amarelo para score entre 30 e 69 (morno)', () => {
    render(<LeadScoreBadge score={55} />);
    const badge = screen.getByTestId('lead-score-badge');
    expect(badge).toHaveStyle({ backgroundColor: expect.stringContaining('yellow') });
  });

  it('deve renderizar badge verde para score >= 70 (quente)', () => {
    render(<LeadScoreBadge score={85} />);
    const badge = screen.getByTestId('lead-score-badge');
    expect(badge).toHaveStyle({ backgroundColor: expect.stringContaining('green') });
  });

  it('deve exibir rótulo de acessibilidade', () => {
    render(<LeadScoreBadge score={50} />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
```

### `FinancingSimulatorScreen.test.jsx`
```jsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import FinancingSimulatorScreen from '../../screens/FinancingSimulatorScreen';

// Mock da API
vi.mock('../../services/api', () => ({
  post: vi.fn().mockResolvedValue({
    data: {
      monthlyPayment: 1762.67,
      totalPaid: 634561.20,
      totalInterest: 394561.20,
      installments: [],
    },
  }),
}));

describe('FinancingSimulatorScreen', () => {
  it('deve exibir resultado após preencher o formulário', async () => {
    const user = userEvent.setup();
    render(<FinancingSimulatorScreen />);

    await user.type(screen.getByLabelText(/valor do imóvel/i), '300000');
    await user.type(screen.getByLabelText(/entrada/i), '60000');
    await user.type(screen.getByLabelText(/prazo/i), '360');
    await user.click(screen.getByRole('button', { name: /simular/i }));

    await waitFor(() => {
      expect(screen.getByText(/R\$ 1\.762/)).toBeInTheDocument();
    });
  });

  it('deve mostrar erro quando entrada supera valor do imóvel', async () => {
    const user = userEvent.setup();
    render(<FinancingSimulatorScreen />);

    await user.type(screen.getByLabelText(/valor do imóvel/i), '200000');
    await user.type(screen.getByLabelText(/entrada/i), '250000');
    await user.click(screen.getByRole('button', { name: /simular/i }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/entrada não pode ser maior/i)).toBeInTheDocument();
  });
});
```

---

## 📊 Cobertura de Testes — Metas

| Módulo | Meta de Cobertura |
|--------|------------------|
| `services/` | ≥ 90% |
| `controllers/` | ≥ 80% |
| `middleware/` | ≥ 95% |
| `models/` (validações) | ≥ 80% |
| `components/` críticos | ≥ 70% |
| `screens/` formulários | ≥ 60% |

### Rodar Testes

```bash
# Backend — todos os testes
cd backend && npm test

# Backend — com cobertura
cd backend && npm run test:coverage

# Backend — apenas unitários
cd backend && npm test -- --testPathPattern=unit

# Frontend — com watch
cd frontend && npm test

# Frontend — com cobertura
cd frontend && npm run test:coverage
```

---

## 🚦 Integração com CI/CD

```yaml
# .github/workflows/ci-smoke.yml — adicionar step de testes:
- name: Run unit tests
  run: |
    cd backend && npm ci && npm test -- --coverage
    cd frontend && npm ci && npm test -- --coverage --run
    
- name: Upload coverage
  uses: codecov/codecov-action@v4
```
