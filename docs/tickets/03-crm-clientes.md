# 👥 [TICKET-03] CRM de Clientes — Lead Scoring e Funil de Conversão

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🔴 **Alta**

## Descrição
Evoluir o módulo de clientes para um CRM completo com lead scoring automático,
histórico de interações, segmentação inteligente e automação de follow-up.

## Contexto
Módulo atual em `backend/controllers/clientController.js` e model `backend/models/client.js`.
Componente `frontend/src/components/LeadScoreBadge.jsx` já existe (parcialmente implementado).
Serviço `frontend/src/services/clientService.js` já criado.

## Tarefas

### Backend
- [ ] Implementar algoritmo de Lead Score automático (0-100) baseado em:
  - Interações recentes (+5 por contato)
  - Tipo de imóvel desejado vs disponibilidade (+10)
  - Capacidade financeira vs faixa de preço (+20)
  - Tempo no funil (-2 por semana sem contato)
- [ ] Endpoint `GET /api/clients/:id/timeline` — histórico completo de interações
- [ ] Endpoint `POST /api/clients/:id/interactions` — registrar interação (ligação, e-mail, visita)
- [ ] Endpoint `GET /api/clients/segments` — segmentação por score, tipo, fase
- [ ] Serviço `LeadScoringService.js` — recalcular score via cron (a cada 6 horas)
- [ ] Automação de e-mail de follow-up via Nodemailer para leads frios (score < 30)

### Frontend
- [ ] Timeline de interações em `ClientDetailScreen.jsx`
- [ ] Gráfico de evolução do Lead Score
- [ ] Filtro de clientes por segmento/score no `ClientListScreen.jsx`
- [ ] Kanban de clientes por fase do funil (novo, qualificado, proposta, fechado)
- [ ] Card expandível com próximas ações sugeridas pela IA
- [ ] Botão de adicionar interação com tipo (ligação, WhatsApp, e-mail, visita)

### Integração
- [ ] Integração com WhatsApp Business API para registro automático de contatos
- [ ] Webhook de recebimento de leads de portais imobiliários
- [ ] Exportação de lista de clientes em CSV/Excel

## Critérios de Aceite
- [ ] Score atualizado automaticamente a cada 6 horas
- [ ] Timeline mostra todas as interações em ordem cronológica
- [ ] E-mail de follow-up disparado automaticamente para leads frios
- [ ] Kanban com drag-and-drop entre fases funcional
- [ ] Exportação CSV com dados completos do cliente

## Modelos de Dados Afetados
- `backend/models/client.js` — adicionar `leadScore`, `interactions[]`, `segment`, `funnelStage`

## Referências
- Arquivos: `backend/controllers/clientController.js`, `frontend/src/components/LeadScoreBadge.jsx`
- Serviço: `frontend/src/services/creditAnalysisService.js` (análise de crédito para qualificação financeira do cliente)

## Estimativa
**13 story points** — 1 semana de desenvolvimento
