# 📄 [TICKET-05] Gerador de Propostas — PDF, Assinatura Digital e Templates

## Tipo
`enhancement` · `feature` · `backend` · `frontend`

## Prioridade
🟠 **Média-Alta**

## Descrição
Aprimorar o gerador de propostas com geração de PDF profissional, assinatura digital,
templates personalizáveis por construtora e rastreamento de visualizações.

## Contexto
Tela atual em `frontend/src/screens/ProposalGeneratorScreen.jsx`.
Sem geração de PDF no backend atualmente.

## Tarefas

### Backend
- [ ] Integrar biblioteca `puppeteer` ou `pdfkit` para geração de PDF
- [ ] Endpoint `POST /api/proposals/generate` — gerar PDF e salvar no S3
- [ ] Endpoint `GET /api/proposals/:id/download` — download do PDF assinado
- [ ] Endpoint `POST /api/proposals/:id/send` — enviar proposta por e-mail com link rastreado
- [ ] Modelo `Proposal.js`:
  ```
  proposalId, clientId, propertyId, agentId, value, conditions,
  pdfUrl, status (draft/sent/viewed/accepted/rejected),
  sentAt, viewedAt, signedAt, expiresAt
  ```
- [ ] Webhook de rastreamento de abertura de e-mail (pixel tracking)
- [ ] Integração com DocuSign ou assine.io para assinatura digital

### Frontend
- [ ] Editor WYSIWYG de proposta com campos dinâmicos
- [ ] Galeria de templates de proposta (Residencial, Comercial, Lançamento)
- [ ] Visualizador de PDF inline (antes de enviar)
- [ ] Tela de histórico de propostas com status visual
- [ ] Notificação em tempo real quando cliente abre a proposta
- [ ] Botão "Solicitar Assinatura Digital"

### Automações
- [ ] Lembrete automático 3 dias antes do vencimento da proposta
- [ ] Notificação push para o corretor quando cliente visualiza a proposta
- [ ] Report semanal de propostas: enviadas, visualizadas, aceitas, rejeitadas

## Critérios de Aceite
- [ ] PDF gerado em < 5 segundos com layout profissional
- [ ] Link de rastreamento único por proposta enviada
- [ ] Notificação ao corretor em < 1 min após cliente abrir o e-mail
- [ ] Assinatura digital com validade jurídica (ICP-Brasil ou equivalente)
- [ ] Templates renderizados corretamente em mobile

## Modelos de Dados Afetados
- Criar: `backend/models/Proposal.js`

## Estimativa
**8 story points** — 4-5 dias de desenvolvimento
