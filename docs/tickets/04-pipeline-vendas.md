# 📊 [TICKET-04] Pipeline de Vendas — Kanban Avançado e Automações

## Tipo
`enhancement` · `feature` · `frontend` · `backend`

## Prioridade
🟠 **Média-Alta**

## Descrição
Transformar o pipeline de vendas em um Kanban totalmente funcional com automações,
alertas de SLA, previsão de fechamento por IA e relatórios de conversão por etapa.

## Contexto
Tela atual em `frontend/src/screens/PipelineScreen.jsx`. 
Não há um modelo dedicado de Pipeline no backend — negócios são gerenciados via `client.js`.

## Tarefas

### Backend
- [ ] Criar model `Deal.js` — negócio/oportunidade independente do cliente
  ```
  dealId, clientId, propertyId, agentId, stage, value, probability,
  expectedCloseDate, activities[], createdAt, updatedAt
  ```
- [ ] CRUD completo: `GET/POST/PUT/DELETE /api/deals`
- [ ] Endpoint `PUT /api/deals/:id/stage` — mover negócio entre etapas
- [ ] Endpoint `GET /api/deals/forecast` — previsão de receita por mês
- [ ] Serviço de SLA: alertar quando negócio estiver sem atividade por X dias
- [ ] Histórico de movimentações de etapa (audit log)

### Frontend
- [ ] Kanban com 6 colunas: Prospecção → Qualificação → Visita → Proposta → Negociação → Fechado
- [ ] Drag-and-drop entre colunas com animação suave
- [ ] Card do negócio com: foto do imóvel, nome do cliente, valor, data prevista, score de saúde
- [ ] Indicador visual de SLA (verde/amarelo/vermelho por tempo sem atividade)
- [ ] Painel lateral de detalhes ao clicar no card
- [ ] Filtros por corretor, período, valor e etapa
- [ ] Gráfico de funil (conversão entre etapas)

### Automações
- [ ] Notificação push quando negócio fica 48h sem atividade
- [ ] E-mail de resumo semanal do pipeline para o gerente
- [ ] Gatilho automático: ao mover para "Proposta", criar tarefa de follow-up em 2 dias

## Critérios de Aceite
- [ ] Drag-and-drop funcional com persistência no backend
- [ ] SLA visual atualizado em tempo real
- [ ] Previsão de receita calculada corretamente
- [ ] Histórico de movimentações disponível por negócio
- [ ] Notificação enviada dentro de 5 minutos do gatilho

## Modelos de Dados Afetados
- Criar: `backend/models/Deal.js`
- Modificar: `backend/models/client.js` — adicionar relação com deals

## Estimativa
**13 story points** — 1 semana de desenvolvimento
