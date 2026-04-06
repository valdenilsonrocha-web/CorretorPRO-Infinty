# ✅ [TICKET-06] Tarefas e Metas — Gestão de Produtividade com IA

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🟡 **Média**

## Descrição
Evoluir o módulo de tarefas e metas com sugestões de priorização por IA, 
integração com calendário, recorrência e relatório de produtividade.

## Contexto
Telas existentes: `frontend/src/screens/TaskManagerScreen.jsx` e `frontend/src/screens/GoalsScreen.jsx`.
Tela `MeuDiaScreen.jsx` — visão diária de tarefas e agenda.

## Tarefas

### Backend
- [ ] Modelo `Task.js` completo:
  ```
  taskId, userId, type (call/visit/follow-up/document/other),
  title, description, clientId, propertyId, dealId,
  dueDate, priority (low/medium/high/urgent), recurrence,
  status (pending/in-progress/done/cancelled), completedAt
  ```
- [ ] Endpoint `GET /api/tasks/today` — tarefas do dia com priorização automática
- [ ] Endpoint `POST /api/tasks/suggest` — IA sugere próximas ações com base no pipeline
- [ ] CRUD de metas: `GET/POST/PUT /api/goals`
- [ ] Cron job: gerar tarefas automáticas de follow-up baseadas em SLA do pipeline

### Frontend
- [ ] Visão Kanban de tarefas: A Fazer → Em Andamento → Concluído
- [ ] Calendário semanal em `MeuDiaScreen.jsx` com drag-and-drop de tarefas
- [ ] Chip de prioridade com cores (urgente: vermelho, alta: laranja, média: amarelo, baixa: verde)
- [ ] Subtarefas com checkbox
- [ ] Progresso de metas com barra e percentual
- [ ] Sugestão de "próxima ação" pela Michele IA ao abrir o app

### Integrações
- [ ] Sincronização bidirecional com Google Calendar
- [ ] Notificação push 30 minutos antes da tarefa
- [ ] Integração com WhatsApp para envio de lembrete via bot

## Critérios de Aceite
- [ ] Tarefas de follow-up criadas automaticamente por SLA
- [ ] IA sugere no mínimo 3 ações prioritárias por dia
- [ ] Sincronização com Google Calendar em < 2 segundos
- [ ] Notificações push enviadas no horário correto
- [ ] Progresso de metas calculado em tempo real

## Modelos de Dados Afetados
- Criar: `backend/models/Task.js`, `backend/models/Goal.js`

## Estimativa
**8 story points** — 4-5 dias de desenvolvimento
