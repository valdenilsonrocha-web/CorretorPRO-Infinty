# 🏠 [TICKET-02] Gestão de Imóveis — Busca Avançada e Matching

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🔴 **Alta**

## Descrição
Aprimorar o módulo de imóveis com busca geoespacial, sistema de matching inteligente
entre imóveis e clientes, upload de múltiplas fotos e integração com portais (ZAP/VivaReal).

## Contexto
Módulo atual em `backend/controllers/propertyController.js` e `frontend/src/screens/PropertyListScreen.jsx`.
O model `backend/models/property.js` existe mas sem índices geoespaciais.

## Tarefas

### Backend
- [ ] Adicionar índice geoespacial `2dsphere` no modelo `property.js`
- [ ] Implementar endpoint `GET /api/properties/near?lat=&lng=&radius=` (busca por raio)
- [ ] Implementar endpoint `GET /api/properties/match/:clientId` (matching IA)
- [ ] Adicionar upload de fotos para AWS S3/Cloudinary com compressão automática
- [ ] Criar serviço `PropertyMatchingService.js` — score de compatibilidade cliente×imóvel
- [ ] Endpoint `POST /api/properties/:id/publish` para publicar em portais externos
- [ ] Adicionar campos: `coordinates`, `virtualTourUrl`, `energyRating`, `iptuValue`
- [ ] Webhook de recebimento de leads dos portais

### Frontend
- [ ] Adicionar mapa interativo (Leaflet/Google Maps) em `PropertyListScreen.jsx`
- [ ] Filtros avançados: área, IPTU, condomínio, distância de pontos de referência
- [ ] Galeria de fotos com carrossel e zoom
- [ ] Botão "Ver Tour Virtual" (iframe 360°)
- [ ] Badge de "Match Score" ao lado de cada imóvel na listagem do cliente
- [ ] Formulário de adicionar imóvel com drag-and-drop de fotos

### Automação
- [ ] Script de sincronização com ZAP Imóveis via API (cron diário)
- [ ] Script de sincronização com VivaReal
- [ ] Notificação push quando imóvel compatível com cliente disponível

## Critérios de Aceite
- [ ] Busca por raio retorna imóveis ordenados por distância
- [ ] Match score calculado em < 200ms
- [ ] Fotos redimensionadas automaticamente (max 1920px, WebP)
- [ ] Sincronização com portais sem erros em ambiente de teste
- [ ] Campos geoespaciais indexados corretamente

## Modelos de Dados Afetados
- `backend/models/property.js` — adicionar `location.coordinates [lng, lat]`, `photos[]`, `portalIds`

## Referências
- Arquivos: `backend/controllers/propertyController.js`, `backend/routes/properties.js`
- Scripts de teste: `scripts/test-properties-matches-smoke.js`

## Estimativa
**13 story points** — 1 semana de desenvolvimento
