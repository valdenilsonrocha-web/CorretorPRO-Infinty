# 📈 [TICKET-07] Analytics e Relatórios — Dashboard BI em Tempo Real

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🟠 **Média-Alta**

## Descrição
Construir um módulo de analytics completo com KPIs em tempo real, relatórios
exportáveis, análise de desempenho por corretor e insights preditivos.

## Contexto
Tela existente: `frontend/src/screens/AnalyticsDashboardScreen.jsx`.
Controller: `backend/controllers/reportController.js` e `backend/routes/reportsRoutes.js`.
Script de testes: `scripts/test-analytics-endpoint.js`.

## Tarefas

### Backend
- [ ] Endpoint `GET /api/analytics/dashboard` — KPIs consolidados:
  - Imóveis cadastrados/vendidos/alugados
  - Clientes ativos/novos/convertidos
  - Negócios no pipeline (valor total e por etapa)
  - Taxa de conversão por etapa
  - Receita realizada vs meta do mês
- [ ] Endpoint `GET /api/analytics/performance?agentId=&period=` — desempenho por corretor
- [ ] Endpoint `GET /api/reports/export?type=pdf|csv&module=` — exportação de relatórios
- [ ] Agregações MongoDB com pipeline de $lookup e $group para performance
- [ ] Cache de resultado de analytics (Redis/memória, TTL 5 min)

### Frontend
- [ ] Gráfico de barras: imóveis vendidos por mês (Recharts/Chart.js)
- [ ] Gráfico de pizza: distribuição de imóveis por tipo/bairro
- [ ] Gráfico de linha: evolução do lead score médio
- [ ] Funil de conversão visual (pipeline percentuais)
- [ ] Card de ranking de corretores com avatares e pontuação
- [ ] Seletor de período (7 dias, 30 dias, 90 dias, personalizado)
- [ ] Botão de exportar PDF/CSV

### Automações
- [ ] Relatório diário por e-mail para o gestor (7h da manhã)
- [ ] Relatório semanal de pipeline para a equipe (toda segunda)
- [ ] Alerta quando meta mensal atingir 50% e 100%

## Critérios de Aceite
- [ ] Dashboard carrega em < 2 segundos (com cache)
- [ ] Gráficos renderizam corretamente em mobile
- [ ] Exportação PDF gerada em < 10 segundos
- [ ] KPIs coincidem com dados brutos do banco
- [ ] Alerta de meta dispara no momento correto

## Modelos de Dados Afetados
- `backend/models/Report.js` — adicionar campos de agregação e scheduling

## Referências
- Controller: `backend/controllers/reportController.js`
- Teste: `scripts/test-analytics-endpoint.js`

## Estimativa
**8 story points** — 4-5 dias de desenvolvimento
