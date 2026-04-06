# 🔐 [TICKET-01] Autenticação e Segurança — Hardening e MFA

## Tipo
`enhancement` · `security` · `backend`

## Prioridade
🔴 **Alta**

## Descrição
Fortalecer o sistema de autenticação atual adicionando Multi-Factor Authentication (MFA), 
melhorar o gerenciamento de sessões e garantir conformidade com LGPD e OWASP Top 10.

## Contexto
O sistema atual possui:
- JWT (access: 15 min / refresh: 7 dias) em `backend/middleware/jwtEnhanced.js`
- Rate limiting: 100 req/15 min
- Bcrypt para hash de senhas
- Helmet.js para headers de segurança

Pontos a melhorar identificados nos arquivos `authController.js` e `authSecure.js`.

## Tarefas

### Backend
- [ ] Implementar TOTP (Time-based OTP) via `speakeasy` para MFA
- [ ] Adicionar endpoint `POST /api/auth/mfa/enable` e `POST /api/auth/mfa/verify`
- [ ] Implementar blacklist de tokens no logout (Redis ou collection MongoDB)
- [ ] Adicionar log de tentativas de login suspeitas em `Activity.js`
- [ ] Implementar bloqueio de conta após 5 tentativas falhas (lockout de 15 min)
- [ ] Adicionar detecção de IP/User-Agent suspeito
- [ ] Implementar password policy (mínimo 8 chars, letras + números + especiais)

### Frontend
- [ ] Criar tela `MFASetupScreen.jsx` com QR Code para autenticador
- [ ] Criar tela `MFAVerifyScreen.jsx` para código OTP no login
- [ ] Exibir sessões ativas na tela de configurações
- [ ] Botão "Sair de todos os dispositivos"

### Testes
- [ ] Testes unitários para `authController.js` (Jest)
- [ ] Testes de integração para fluxo completo de MFA
- [ ] Teste de rate limiting com k6 ou autocannon

## Critérios de Aceite
- [ ] Login com MFA habilitado exige código TOTP
- [ ] Tokens inválidos após logout em < 1 segundo
- [ ] Bloqueio automático após 5 tentativas inválidas
- [ ] Senha fraca rejeitada com mensagem descritiva
- [ ] Log de atividades suspeitas registrado

## Modelos de Dados Afetados
- `backend/models/user.js` — adicionar campos `mfaSecret`, `mfaEnabled`, `loginAttempts`, `lockedUntil`
- `backend/models/Activity.js` — adicionar tipo `security_event`

## Referências
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [RFC 6238 — TOTP](https://datatracker.ietf.org/doc/html/rfc6238)
- Arquivos relacionados: `backend/middleware/jwtEnhanced.js`, `backend/controllers/authController.js`

## Estimativa
**5 story points** — 3-4 dias de desenvolvimento
