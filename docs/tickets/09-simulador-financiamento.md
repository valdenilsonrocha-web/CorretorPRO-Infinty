# 💰 [TICKET-09] Simulador de Financiamento — Tabelas SAC/PRICE e Comparativo

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🟡 **Média**

## Descrição
Aprimorar o simulador de financiamento com comparativo entre tabelas SAC e PRICE,
integração com taxas reais de bancos, análise de capacidade de pagamento e exportação.

## Contexto
Tela existente: `frontend/src/screens/FinancingSimulatorScreen.jsx`.
Arquivo Python de cálculo: `frontend/src/calculator.py` (não integrado ao frontend).
Arquivos de referência: `frontend/src/financial_rates.py`, `frontend/src/currency_exchange.py`.

## Tarefas

### Backend
- [ ] Mover lógica de cálculo Python para `backend/services/FinancingCalculatorService.js`
- [ ] Endpoint `POST /api/financing/simulate` — simular com múltiplos cenários
  - Parâmetros: `propertyValue`, `entryValue`, `term`, `rate`, `table (SAC|PRICE|MISTO)`
  - Retorno: parcelas mês a mês, total pago, juros totais, amortização
- [ ] Endpoint `GET /api/financing/rates` — taxas atuais dos principais bancos (cache 24h)
- [ ] Scraper ou API de taxas: Caixa, Itaú, Bradesco, Santander, BB
- [ ] Endpoint `POST /api/financing/capacity` — calcular renda mínima necessária
- [ ] Endpoint `POST /api/financing/compare` — comparar 3 cenários lado a lado

### Frontend
- [ ] Comparativo visual lado a lado: SAC vs PRICE
- [ ] Gráfico de evolução do saldo devedor ao longo do tempo
- [ ] Slider interativo para ajustar entrada, prazo e taxa
- [ ] Tabela completa de amortização (mês a mês, colapsável)
- [ ] Card de "Renda Mínima Necessária" com semáforo de capacidade
- [ ] Botão "Exportar Simulação em PDF"
- [ ] Salvar simulação vinculada a um cliente/imóvel

### Integrações
- [ ] Integração com API do Banco Central (BACEN) para taxas SELIC/IPCA
- [ ] Consulta de score de crédito via `creditAnalysisService.js`

## Critérios de Aceite
- [ ] Cálculo SAC e PRICE matematicamente correto (validado contra simuladores oficiais)
- [ ] Taxas de bancos atualizadas diariamente
- [ ] Comparativo renderiza corretamente em mobile
- [ ] PDF exportado com tabela de amortização completa
- [ ] Simulação salva associada ao cliente em < 1 segundo

## Modelos de Dados Afetados
- Criar: `backend/models/FinancingSimulation.js`

## Referências
- Tela: `frontend/src/screens/FinancingSimulatorScreen.jsx`
- Cálculos: `frontend/src/calculator.py`

## Estimativa
**5 story points** — 3-4 dias de desenvolvimento
