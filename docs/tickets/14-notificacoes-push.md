# 🔔 [TICKET-14] Notificações Push — Web Push, Mobile e Central de Notificações

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🟡 **Média**

## Descrição
Implementar sistema completo de notificações push para web (Service Worker + FCM),
mobile (Capacitor) e in-app, com central de notificações e configurações granulares.

## Contexto
Controller: `backend/controllers/pushController.js`.
Route: `backend/routes/push.js`.
Model: `backend/models/PushToken.js`.

## Tarefas

### Backend
- [ ] Integrar Firebase Cloud Messaging (FCM) para web push
- [ ] Endpoint `POST /api/push/subscribe` — registrar token do dispositivo
- [ ] Endpoint `DELETE /api/push/unsubscribe` — remover token
- [ ] Endpoint `POST /api/push/send` — disparar notificação (admin only)
- [ ] Serviço `NotificationService.js` — métodos para cada tipo de evento:
  - `notifyNewLead(agentId, clientData)`
  - `notifyDealUpdate(agentId, dealData)`
  - `notifyTaskReminder(userId, taskData)`
  - `notifyBadgeEarned(userId, badge)`
- [ ] Modelo de `Notification.js` (central in-app):
  ```
  userId, type, title, message, data, read, createdAt
  ```
- [ ] Endpoint `GET /api/notifications` — listar notificações do usuário
- [ ] Endpoint `PUT /api/notifications/read-all` — marcar todas como lidas

### Frontend
- [ ] Service Worker para web push (`public/sw.js`)
- [ ] Solicitação de permissão de notificação após login
- [ ] Ícone de sino no header com badge de não lidas
- [ ] Central de notificações (dropdown ou tela dedicada)
- [ ] Configurações de notificação por tipo (`SettingsScreen.jsx`)
- [ ] Integração com Capacitor para mobile push nativo

### Automações
- [ ] Notificação de lembrete de tarefa (30 min antes)
- [ ] Notificação de lead novo em < 30 segundos do cadastro
- [ ] Notificação de reserva de unidade expirando

## Critérios de Aceite
- [ ] Push entregue em < 30 segundos após gatilho
- [ ] Usuário consegue desativar notificações por tipo
- [ ] Central de notificações marca como lida ao clicar
- [ ] Service Worker registrado corretamente em produção
- [ ] Mobile push funciona em iOS e Android via Capacitor

## Modelos de Dados Afetados
- Criar: `backend/models/Notification.js`
- Modificar: `backend/models/PushToken.js` — adicionar `platform`, `active`

## Estimativa
**8 story points** — 4-5 dias de desenvolvimento
