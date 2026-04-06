# 🤖 [TICKET-08] Michele IA — Assistente Inteligente com RAG e Contexto

## Tipo
`enhancement` · `ai` · `backend` · `frontend`

## Prioridade
🔴 **Alta**

## Descrição
Evoluir a Michele de um chatbot básico para um assistente com RAG (Retrieval-Augmented
Generation), memória de conversas, ações proativas e integração com todos os módulos.

## Contexto
Componente atual: `frontend/src/components/SupportAIChatWidget.jsx`.
Context: `frontend/src/context/SupportAIContext.jsx`.
Base de conhecimento: `frontend/src/data/supportKnowledgeBase.json`.
Backend: `backend/controllers/aiContentController.js`, `backend/routes/ai.js`.
Utils: `backend/utils/aiPrompts.js`.

## Tarefas

### Backend
- [ ] Integrar OpenAI GPT-4o ou Claude 3.5 Sonnet como LLM principal
- [ ] Implementar RAG com embeddings de conhecimento imobiliário + dados do usuário
- [ ] Endpoint `POST /api/ai/chat` — mensagem com contexto do usuário (imóveis, clientes, pipeline)
- [ ] Endpoint `GET /api/ai/suggestions` — sugestões proativas baseadas no contexto atual
- [ ] Endpoint `POST /api/ai/generate-description` — gerar descrição de imóvel
- [ ] Endpoint `POST /api/ai/generate-proposal` — rascunho de proposta comercial
- [ ] Persistir histórico de conversas por usuário (últimas 50 mensagens)
- [ ] Rate limiting específico para IA (20 msgs/hora por usuário free)

### Frontend
- [ ] Chat widget com histórico de conversas persistido
- [ ] Typing indicator animado enquanto IA processa
- [ ] Ações rápidas (chips clicáveis): "Resumir meu dia", "Sugerir próxima ação", "Analisar cliente"
- [ ] Tela expandida de chat em `CoachIAScreen.jsx`
- [ ] Integração contextual: ao abrir detalhes do imóvel, Michele sugere ações relevantes
- [ ] Voz (Text-to-Speech) para leitura das respostas da Michele

### Integrações
- [ ] Webhook para receber mensagens do WhatsApp e responder via Michele
- [ ] Integração com sistema de tarefas: Michele cria tarefas via comando de voz/texto

## Critérios de Aceite
- [ ] Tempo de resposta da IA < 3 segundos (p95)
- [ ] Michele tem contexto dos últimos 10 turnos de conversa
- [ ] Geração de descrição de imóvel em português com qualidade profissional
- [ ] Rate limiting não bloqueia usuário premium
- [ ] Histórico de conversa preservado após refresh da página

## Modelos de Dados Afetados
- Criar: `backend/models/ChatHistory.js`
- Modificar: `backend/utils/aiPrompts.js` — adicionar prompts para novos contextos

## Referências
- Arquivos: `frontend/src/components/SupportAIChatWidget.jsx`, `backend/routes/ai.js`
- Conhecimento: `frontend/src/data/supportKnowledgeBase.json`

## Estimativa
**13 story points** — 1 semana de desenvolvimento
