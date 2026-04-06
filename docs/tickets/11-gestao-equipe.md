# 👨‍💼 [TICKET-11] Gestão de Equipe — Roles, Performance e Treinamentos

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🟡 **Média**

## Descrição
Fortalecer o módulo de gestão de equipe com controle granular de permissões,
dashboards de performance individual, sistema de treinamentos e metas por equipe.

## Contexto
Telas: `frontend/src/screens/TeamManagementScreen.jsx`, `frontend/src/screens/LessonScreen.jsx`.
Controllers: `backend/controllers/teamController.js`, `backend/models/Team.js`.

## Tarefas

### Backend
- [ ] Implementar RBAC (Role-Based Access Control) completo:
  - Roles: `admin`, `manager`, `agent`, `viewer`
  - Permissões granulares por módulo (read/write/delete)
- [ ] Modelo `Training.js`:
  ```
  trainingId, title, description, type (video/pdf/quiz),
  content, duration, requiredFor (roles[]), completedBy[]
  ```
- [ ] Endpoint `GET /api/team/performance/:userId?period=` — KPIs individuais
- [ ] Endpoint `POST /api/team/assign-goal` — atribuir meta individual
- [ ] Endpoint `GET /api/trainings` e `POST /api/trainings/:id/complete`
- [ ] Middleware de autorização por role em todas as rotas protegidas

### Frontend
- [ ] Dashboard de performance do corretor (mini KPIs + gráfico)
- [ ] Tabela de equipe com filtros por role, status, performance
- [ ] Modal de edição de permissões por usuário
- [ ] Tela de treinamentos com progresso e certificado de conclusão
- [ ] Metas individuais vs. realizadas com barra de progresso
- [ ] Botão "Convidar Membro" com envio de e-mail de boas-vindas

### Segurança
- [ ] Garantir que `viewer` não acessa dados de outros corretores
- [ ] `agent` visualiza apenas seus próprios clientes e imóveis
- [ ] `manager` visualiza toda a equipe mas não pode deletar registros de admin
- [ ] Auditoria de ações por role em `Activity.js`

## Critérios de Aceite
- [ ] Usuário com role `viewer` recebe 403 ao tentar editar
- [ ] Manager visualiza performance de toda sua equipe
- [ ] Treinamento marcado como concluído persiste após refresh
- [ ] E-mail de convite enviado em < 30 segundos
- [ ] KPIs de performance consistentes com dados do pipeline

## Modelos de Dados Afetados
- Modificar: `backend/models/user.js` — `role`, `permissions[]`, `teamId`
- Criar: `backend/models/Training.js`

## Referências
- `backend/controllers/teamController.js`, `backend/models/Team.js`

## Estimativa
**8 story points** — 4-5 dias de desenvolvimento
