# 🏗️ [TICKET-12] Suite Construtora — Empreendimentos, Unidades e Espelho de Vendas

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🔴 **Alta**

## Descrição
Completar a Suite Construtora com gestão completa de empreendimentos, espelho de vendas
interativo, controle de unidades por bloco/pavimento e relatórios de velocidade de vendas.

## Contexto
Models: `backend/models/Empreendimento.js`, `backend/models/Unidade.js`.
Controllers: `backend/controllers/construtoraController.js`.
Routes: `backend/routes/empreendimentos.js`, `backend/routes/unidades.js`.
Telas: `frontend/src/screens/EmpreendimentoFormScreen.jsx`, `frontend/src/screens/EspelhoVendasScreen.jsx`.

## Tarefas

### Backend
- [ ] Completar CRUD de empreendimento com validação de campos obrigatórios
- [ ] Endpoint `GET /api/empreendimentos/:id/espelho` — mapa completo de unidades por status
- [ ] Endpoint `PUT /api/unidades/:id/status` — atualizar status (disponível/reservado/vendido/bloqueado)
- [ ] Endpoint `POST /api/empreendimentos/:id/reserve` — reservar unidade por prazo (ex: 48h)
- [ ] Job de liberação automática de reservas expiradas
- [ ] Endpoint `GET /api/empreendimentos/:id/velocidade` — velocidade de vendas (unidades/semana)
- [ ] Importação de unidades via CSV/Excel
- [ ] Relatório de comissão por unidade vendida

### Frontend
- [ ] Espelho de vendas interativo: grid visual de blocos/pavimentos/unidades
  - Cores: verde (disponível), amarelo (reservado), vermelho (vendido), cinza (bloqueado)
  - Clique na unidade abre painel de detalhes/ação
- [ ] Filtros no espelho: pavimento, tipologia, metragem, preço
- [ ] Formulário de empreendimento com upload de planta e renders
- [ ] Cronômetro de reserva (countdown) na unidade reservada
- [ ] Tela de velocidade de vendas com gráfico de burndown

### Integrações
- [ ] Sincronização automática com portal de lançamentos da construtora
- [ ] Notificação push para equipe quando unidade é reservada/vendida

## Critérios de Aceite
- [ ] Espelho carrega em < 3 segundos para empreendimentos com 500+ unidades
- [ ] Reserva expira automaticamente no prazo configurado
- [ ] CSV com 200 unidades importado em < 10 segundos
- [ ] Status no espelho reflete banco de dados em tempo real
- [ ] Relatório de velocidade de vendas matematicamente correto

## Modelos de Dados Afetados
- `backend/models/Empreendimento.js` — adicionar `blocks[]`, `salesVelocity`, `renders[]`
- `backend/models/Unidade.js` — adicionar `reservedBy`, `reservedUntil`, `commission`

## Estimativa
**13 story points** — 1 semana de desenvolvimento
