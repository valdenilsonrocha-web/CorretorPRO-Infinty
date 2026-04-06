# 📚 Documentação Técnica — CorretorPRO

Bem-vindo à documentação técnica completa do CorretorPRO. Este diretório contém
tickets detalhados, arquitetura de banco de dados, guias de TDD/SOLID e exemplos de código.

---

## 📋 Tickets (Issues)

Cada arquivo de ticket segue o formato GitHub Issues com tarefas detalhadas,
critérios de aceite, modelos afetados e estimativa em story points.

| # | Módulo | Prioridade | Story Points |
|---|--------|-----------|-------------|
| [01](./tickets/01-autenticacao-seguranca.md) | 🔐 Autenticação e Segurança (MFA) | 🔴 Alta | 5 |
| [02](./tickets/02-gestao-imoveis.md) | 🏠 Gestão de Imóveis (busca geo + matching) | 🔴 Alta | 13 |
| [03](./tickets/03-crm-clientes.md) | 👥 CRM de Clientes (lead scoring) | 🔴 Alta | 13 |
| [04](./tickets/04-pipeline-vendas.md) | 📊 Pipeline de Vendas (Kanban + SLA) | 🟠 Média-Alta | 13 |
| [05](./tickets/05-gerador-propostas.md) | 📄 Gerador de Propostas (PDF + assinatura) | 🟠 Média-Alta | 8 |
| [06](./tickets/06-tarefas-metas.md) | ✅ Tarefas e Metas (IA + calendário) | 🟡 Média | 8 |
| [07](./tickets/07-analytics-relatorios.md) | 📈 Analytics e Relatórios (BI) | 🟠 Média-Alta | 8 |
| [08](./tickets/08-michele-ia-assistente.md) | 🤖 Michele IA (RAG + contexto) | 🔴 Alta | 13 |
| [09](./tickets/09-simulador-financiamento.md) | 💰 Simulador de Financiamento | 🟡 Média | 5 |
| [10](./tickets/10-gamificacao.md) | 🎮 Gamificação (badges + desafios) | 🟡 Média | 8 |
| [11](./tickets/11-gestao-equipe.md) | 👨‍💼 Gestão de Equipe (RBAC) | 🟡 Média | 8 |
| [12](./tickets/12-suite-construtora.md) | 🏗️ Suite Construtora (espelho) | 🔴 Alta | 13 |
| [13](./tickets/13-assinaturas-cobranca.md) | 💳 Assinaturas e Cobrança (Stripe) | 🔴 Alta | 8 |
| [14](./tickets/14-notificacoes-push.md) | 🔔 Notificações Push (FCM) | 🟡 Média | 8 |
| [15](./tickets/15-analise-mercado-ia.md) | 📉 Análise de Mercado e IA Preditiva | 🟡 Média | 13 |

**Total estimado**: ~137 story points (~14-16 semanas para uma equipe de 2 devs)

---

## 🏛️ Arquitetura

| Documento | Descrição |
|-----------|-----------|
| [DATABASE_SCHEMA.md](./architecture/DATABASE_SCHEMA.md) | Schemas MongoDB completos, índices, relações e boas práticas |
| [TDD_GUIDE.md](./architecture/TDD_GUIDE.md) | Guia TDD com exemplos de testes unitários e de integração |
| [SOLID_GUIDE.md](./architecture/SOLID_GUIDE.md) | Princípios SOLID aplicados ao CorretorPRO com exemplos reais |

---

## 💻 Exemplos de Código

### Backend
| Arquivo | Descrição |
|---------|-----------|
| [LeadScoringService.js](./examples/backend/LeadScoringService.js) | Serviço de lead scoring com regras de negócio |
| [FinancingCalculatorService.js](./examples/backend/FinancingCalculatorService.js) | Cálculo financeiro SAC/PRICE |
| [NotificationService.js](./examples/backend/NotificationService.js) | Serviço de notificações push + in-app + email |
| [planGuard.js](./examples/backend/planGuard.js) | Middleware de controle de acesso por plano de assinatura |

### Frontend
| Arquivo | Descrição |
|---------|-----------|
| [useProperties.js](./examples/frontend/useProperties.js) | Hook de listagem e filtro de imóveis com cache |
| [PipelineKanban.jsx](./examples/frontend/PipelineKanban.jsx) | Kanban de pipeline com drag-and-drop |
| [GamificationBadgePopup.jsx](./examples/frontend/GamificationBadgePopup.jsx) | Pop-up de conquista com confetti |

### Integrações
| Arquivo | Descrição |
|---------|-----------|
| [StripeWebhookHandler.js](./examples/integration/StripeWebhookHandler.js) | Handler de webhooks Stripe com idempotência |
| [PortalSyncService.js](./examples/integration/PortalSyncService.js) | Sincronização ZAP/VivaReal com Strategy Pattern |

### Automação
| Arquivo | Descrição |
|---------|-----------|
| [cron-lead-scoring.js](./examples/automation/cron-lead-scoring.js) | Cron jobs: lead scoring, follow-up, SLA |
| [sync-portals-cron.js](./examples/automation/sync-portals-cron.js) | Cron de sincronização com portais |
| [ci-pipeline.yml](./examples/automation/ci-pipeline.yml) | GitHub Actions CI completo (lint + test + build + smoke) |

---

## 🗺️ Roadmap Sugerido

### Sprint 1 (Semanas 1-2) — Fundação
- [ ] TICKET-01: MFA e segurança
- [ ] TICKET-13: Assinaturas Stripe

### Sprint 2 (Semanas 3-4) — Core CRM
- [ ] TICKET-03: CRM Lead Scoring
- [ ] TICKET-04: Pipeline Kanban

### Sprint 3 (Semanas 5-6) — Imóveis e Construtora
- [ ] TICKET-02: Busca geoespacial
- [ ] TICKET-12: Suite Construtora

### Sprint 4 (Semanas 7-8) — IA e Analytics
- [ ] TICKET-08: Michele IA RAG
- [ ] TICKET-07: Analytics Dashboard

### Sprint 5 (Semanas 9-10) — Automações
- [ ] TICKET-05: Propostas PDF
- [ ] TICKET-14: Notificações Push

### Sprint 6 (Semanas 11-12) — Engajamento
- [ ] TICKET-10: Gamificação
- [ ] TICKET-11: Gestão de Equipe RBAC

### Sprint 7 (Semanas 13-14) — Expansão
- [ ] TICKET-09: Simulador Financiamento
- [ ] TICKET-06: Tarefas + Google Calendar
- [ ] TICKET-15: Análise de Mercado

---

## 🔗 Links Úteis

- [README.md](../README.md) — Documentação principal
- [OTIMIZACOES_COMPLETAS.md](../OTIMIZACOES_COMPLETAS.md) — Otimizações já implementadas
- [Backend](../backend/) — Código do servidor Node.js
- [Frontend](../frontend/) — Código React
