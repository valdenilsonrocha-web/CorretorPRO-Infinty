# 📉 [TICKET-15] Análise de Mercado e IA Preditiva — Tendências e Valuation

## Tipo
`enhancement` · `feature` · `backend` · `ai`

## Prioridade
🟡 **Média**

## Descrição
Completar o módulo de análise de mercado com IA preditiva de preços, análise de
tendências por bairro/tipo, comparativo de mercado (CMA) e relatório de valuation.

## Contexto
Controllers: `backend/controllers/marketAnalysisController.js`, `backend/controllers/predictiveAIController.js`.
Routes: `backend/routes/marketAnalysis.js`, `backend/routes/predictiveAI.js`.
Models: `backend/models/MarketAnalysis.js`, `backend/models/Scenario.js`.
Componente: `frontend/src/components/MarketAnalysisReport.jsx`.

## Tarefas

### Backend
- [ ] Coletar dados de mercado de APIs públicas (FipeZAP, IBGE, Banco Central)
- [ ] Modelo preditivo de preço por m² por bairro (regressão linear ou ML simples)
- [ ] Endpoint `GET /api/market/trends?city=&neighborhood=&type=` — tendências 12 meses
- [ ] Endpoint `POST /api/market/valuation` — avaliar imóvel com base em comparáveis
- [ ] Endpoint `GET /api/market/cma/:propertyId` — Comparative Market Analysis
- [ ] Endpoint `GET /api/market/heatmap` — dados para heatmap de preços por região
- [ ] Job semanal de atualização de dados de mercado
- [ ] Relatório de valuation em PDF com benchmarks

### Frontend
- [ ] Mapa de calor (heatmap) de preços por região (Leaflet + heatmap plugin)
- [ ] Gráfico de tendência de preço (12 meses) por tipologia
- [ ] Comparador de imóvel vs. mercado (preço pedido vs. média da região)
- [ ] Card "Potencial de Valorização" com % estimado a 12 meses
- [ ] Tela de CMA — lista de comparáveis com ajustes

### Integrações
- [ ] API FipeZAP para dados de mercado
- [ ] API IBGE para dados demográficos e renda
- [ ] Integração com Google Places para pontos de interesse próximos

## Critérios de Aceite
- [ ] Estimativa de preço com margem de erro < 15% em relação ao mercado
- [ ] Dados de tendências atualizados semanalmente
- [ ] Heatmap renderiza com < 5.000 pontos sem travar o browser
- [ ] CMA gera no mínimo 3 comparáveis por imóvel
- [ ] Relatório de valuation gerado em < 10 segundos

## Modelos de Dados Afetados
- `backend/models/MarketAnalysis.js` — adicionar `pricePerSqm`, `trend`, `comparables[]`
- `backend/models/Scenario.js` — adicionar cenários preditivos com intervalo de confiança

## Referências
- Controllers: `backend/controllers/marketAnalysisController.js`, `backend/controllers/predictiveAIController.js`

## Estimativa
**13 story points** — 1 semana de desenvolvimento
