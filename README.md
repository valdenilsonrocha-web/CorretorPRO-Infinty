# ­ƒÅó CorretorPRO - Sistema Completo de Gest├úo Imobili├íria

[![CI Smoke Pipeline](https://github.com/valdenilsonrocha-web/CorretorPRO-Infinty/actions/workflows/ci-smoke.yml/badge.svg)](https://github.com/valdenilsonrocha-web/CorretorPRO-Infinty/actions/workflows/ci-smoke.yml)

Sistema profissional para corretores e construtoras com IA integrada.

## ­ƒÜÇ Quick Start

### Backend
```bash
cd backend
npm install
npm run dev  # Porta 5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev  # Porta 5173
```

### Acesso
- URL: `http://localhost:5173`
- Email: `admin@corretorpro.com`
- Senha: `Master@2026`

## ­ƒôü Estrutura Limpa

```
CorretorPRO/
Ôö£ÔöÇÔöÇ backend/           # Node.js + Express + MongoDB
Ôöé   Ôö£ÔöÇÔöÇ controllers/   # L├│gica de neg├│cio
Ôöé   Ôö£ÔöÇÔöÇ models/        # Schemas MongoDB
Ôöé   Ôö£ÔöÇÔöÇ middleware/    # Auth, security, validation
Ôöé   Ôö£ÔöÇÔöÇ routes/        # API endpoints
Ôöé   ÔööÔöÇÔöÇ server.js      # Entry point
Ôöé
Ôö£ÔöÇÔöÇ frontend/          # React + Vite
Ôöé   Ôö£ÔöÇÔöÇ src/
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ screens/   # 22 p├íginas principais
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ components/ # Componentes reutiliz├íveis
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ context/   # State management
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ config/    # Configura├º├Áes
Ôöé   Ôöé   ÔööÔöÇÔöÇ utils/     # Performance helpers
Ôöé   ÔööÔöÇÔöÇ public/        # Assets (michele.png, etc)
Ôöé
Ôö£ÔöÇÔöÇ README.md          # Este arquivo
ÔööÔöÇÔöÇ OTIMIZACOES_COMPLETAS.md  # Documenta├º├úo t├®cnica
```

## ­ƒÄ» Funcionalidades

### Core System
- Ô£à Gest├úo de Im├│veis
- Ô£à CRM de Clientes  
- Ô£à Pipeline de Vendas
- Ô£à Gerador de Propostas
- Ô£à Tarefas e Metas
- Ô£à Analytics e Relat├│rios

### Features Avan├ºadas
- ­ƒñû Michele - Assistente IA 24/7
- ­ƒôè Dashboard em Tempo Real
- ­ƒÆ░ Simulador de Financiamento
- ­ƒÅå Sistema de Gamifica├º├úo
- ­ƒæÑ Gest├úo de Equipe
- ­ƒÄô Treinamentos

### Suite Construtora
- ­ƒÅù´©Å Gest├úo de Empreendimentos
- ­ƒôÉ Controle de Unidades
- ­ƒÆ╝ Enterprise Features

## ­ƒöº Stack Tecnol├│gico

### Backend
- Node.js 20+ / Express 5
- MongoDB + Mongoose
- JWT Auth + Bcrypt
- Rate Limiting + Helmet

### Frontend
- React 19 + Vite 7
- React Router 7
- CSS Optimizado
- Lazy Loading

## ÔÜí Performance

Todas as otimiza├º├Áes implementadas:
- Ô£à Build em ~10s (esbuild)
- Ô£à CSS: 426ÔåÆ220 linhas (-50%)
- Ô£à Bundle: <500KB gzipped
- Ô£à Context memoization
- Ô£à API cache com TTL
- Ô£à Lazy loading de imagens

**Lighthouse Score**: 85-95 Performance

## ­ƒöÉ Seguran├ºa

- JWT com refresh tokens (15min/7d)
- Bcrypt password hashing
- Rate limiting: 100 req/15min
- Input validation e sanitiza├º├úo
- CSRF protection (produ├º├úo)
- Helmet.js security headers

## ­ƒô▒ Responsivo

- Mobile-first design
- Touch targets 44px (Apple)
- Safe areas (notch/island)
- Font-size 16px (no iOS zoom)

## ­ƒÜÇ Deploy

### Backend (Porta 5000)
```bash
cd backend
npm install
npm start
```

### Frontend (Porta 5173)
```bash
cd frontend
npm install
npm run build
npm run preview
```

## ­ƒôè APIs Principais

### Auth
```
POST /api/auth/register
POST /api/auth/login  
POST /api/auth/refresh
```

### Recursos
```
GET/POST    /api/properties
GET/POST    /api/clients
GET/POST    /api/proposals
GET/POST    /api/tasks
```

## ­ƒñû Michele - Assistente IA

Assistente virtual integrada com:
- Chat widget (canto inferior direito)
- Respostas em tempo real
- Base de conhecimento completa
- Dispon├¡vel 24/7

## ­ƒôØ Comandos ├Üteis

### Desenvolvimento
```bash
# Backend
cd backend && npm run dev

# Frontend  
cd frontend && npm run dev

# Ambos simultaneamente (2 terminais)
```

### Build
```bash
# Frontend production build
cd frontend && npm run build

# Analisar bundle
cd frontend && npx vite-bundle-visualizer
```

### Limpeza
```bash
# Limpar node_modules
rm -rf backend/node_modules frontend/node_modules

# Reinstalar tudo
cd backend && npm install
cd frontend && npm install
```

## ­ƒÄ¿ Design System

**Cores**
- Primary: #0A60FF (Azul)
- Success: #22C55E (Verde)
- Error: #DE350B (Vermelho)
- Warning: #FFAB00 (Amarelo)

**Typography**
- Font: Inter, system
- Escala: clamp() responsivo

**Spacing**
- Base: 8px
- M├║ltiplos: 8, 16, 24, 32px

## ­ƒôä Documenta├º├úo

- [OTIMIZACOES_COMPLETAS.md](OTIMIZACOES_COMPLETAS.md) - Detalhes t├®cnicos

## ­ƒô× Suporte

Fale com Michele diretamente no app (widget azul no canto inferior direito).

---

**Status**: Ô£à Produ├º├úo Ready  
**Vers├úo**: 2.0 Optimized  
**├Ültima atualiza├º├úo**: 30/01/2026  
**┬® 2026 VALDENILSON ROCHA - Todos os direitos reservados**
