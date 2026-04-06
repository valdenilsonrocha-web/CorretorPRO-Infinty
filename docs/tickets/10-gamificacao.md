# 🎮 [TICKET-10] Gamificação — Rankings, Badges e Desafios por Período

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🟡 **Média**

## Descrição
Expandir o sistema de gamificação com rankings em tempo real, sistema de badges,
desafios temporários e recompensas para engajar a equipe de vendas.

## Contexto
Tela existente: `frontend/src/screens/GamificationScreen.jsx`.
Sem modelo dedicado no backend.

## Tarefas

### Backend
- [ ] Modelo `Achievement.js`:
  ```
  userId, type (badge/points/level), name, description,
  criteria, earnedAt, value
  ```
- [ ] Modelo `Challenge.js`:
  ```
  challengeId, title, description, type (individual/team),
  criteria, reward, startDate, endDate, participants[]
  ```
- [ ] Serviço `GamificationService.js` — motor de pontuação:
  - +10 pts: nova visita agendada
  - +20 pts: proposta enviada
  - +50 pts: negócio fechado
  - +5 pts: tarefa concluída no prazo
  - -5 pts: tarefa vencida sem conclusão
- [ ] Endpoint `GET /api/gamification/ranking?period=week|month|year`
- [ ] Endpoint `GET /api/gamification/badges/:userId`
- [ ] Endpoint `GET /api/gamification/challenges/active`
- [ ] Cron job: calcular ranking a cada hora, premiar desafios ao encerrar

### Frontend
- [ ] Pódio animado (Top 3) com avatares e medalhas
- [ ] Lista de ranking com posição, avatar, nome e pontuação
- [ ] Galeria de badges com descrição ao hover
- [ ] Card de desafio ativo com progresso e tempo restante (countdown)
- [ ] Pop-up de conquista ao ganhar um badge (animação confetti)
- [ ] Evolução de nível: Iniciante → Profissional → Expert → Master → Lenda

### Notificações
- [ ] Push quando usuário sobe de posição no ranking
- [ ] Push quando conquista um badge
- [ ] Push quando desafio está terminando em 24h

## Critérios de Aceite
- [ ] Pontos calculados corretamente para cada tipo de ação
- [ ] Ranking atualizado em < 1 hora após ação pontuada
- [ ] Badge concedido automaticamente ao cumprir critério
- [ ] Pop-up de conquista não bloqueia fluxo de trabalho
- [ ] Desafio vencedor premiado automaticamente ao encerrar

## Modelos de Dados Afetados
- Criar: `backend/models/Achievement.js`, `backend/models/Challenge.js`
- Modificar: `backend/models/user.js` — adicionar `points`, `level`, `badges[]`

## Estimativa
**8 story points** — 4-5 dias de desenvolvimento
