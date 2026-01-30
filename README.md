# 🏢 CorretorPRO - Sistema Completo de Gestão Imobiliária

Sistema profissional para corretores e construtoras com IA integrada.

## 🚀 Quick Start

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

## 📁 Estrutura Limpa

```
CorretorPRO/
├── backend/           # Node.js + Express + MongoDB
│   ├── controllers/   # Lógica de negócio
│   ├── models/        # Schemas MongoDB
│   ├── middleware/    # Auth, security, validation
│   ├── routes/        # API endpoints
│   └── server.js      # Entry point
│
├── frontend/          # React + Vite
│   ├── src/
│   │   ├── screens/   # 22 páginas principais
│   │   ├── components/ # Componentes reutilizáveis
│   │   ├── context/   # State management
│   │   ├── config/    # Configurações
│   │   └── utils/     # Performance helpers
│   └── public/        # Assets (michele.png, etc)
│
├── README.md          # Este arquivo
└── OTIMIZACOES_COMPLETAS.md  # Documentação técnica
```

## 🎯 Funcionalidades

### Core System
- ✅ Gestão de Imóveis
- ✅ CRM de Clientes  
- ✅ Pipeline de Vendas
- ✅ Gerador de Propostas
- ✅ Tarefas e Metas
- ✅ Analytics e Relatórios

### Features Avançadas
- 🤖 Michele - Assistente IA 24/7
- 📊 Dashboard em Tempo Real
- 💰 Simulador de Financiamento
- 🏆 Sistema de Gamificação
- 👥 Gestão de Equipe
- 🎓 Treinamentos

### Suite Construtora
- 🏗️ Gestão de Empreendimentos
- 📐 Controle de Unidades
- 💼 Enterprise Features

## 🔧 Stack Tecnológico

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

## ⚡ Performance

Todas as otimizações implementadas:
- ✅ Build em ~10s (esbuild)
- ✅ CSS: 426→220 linhas (-50%)
- ✅ Bundle: <500KB gzipped
- ✅ Context memoization
- ✅ API cache com TTL
- ✅ Lazy loading de imagens

**Lighthouse Score**: 85-95 Performance

## 🔐 Segurança

- JWT com refresh tokens (15min/7d)
- Bcrypt password hashing
- Rate limiting: 100 req/15min
- Input validation e sanitização
- CSRF protection (produção)
- Helmet.js security headers

## 📱 Responsivo

- Mobile-first design
- Touch targets 44px (Apple)
- Safe areas (notch/island)
- Font-size 16px (no iOS zoom)

## 🚀 Deploy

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

## 📊 APIs Principais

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

## 🤖 Michele - Assistente IA

Assistente virtual integrada com:
- Chat widget (canto inferior direito)
- Respostas em tempo real
- Base de conhecimento completa
- Disponível 24/7

## 📝 Comandos Úteis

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

## 🎨 Design System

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
- Múltiplos: 8, 16, 24, 32px

## 📄 Documentação

- [OTIMIZACOES_COMPLETAS.md](OTIMIZACOES_COMPLETAS.md) - Detalhes técnicos

## 📞 Suporte

Fale com Michele diretamente no app (widget azul no canto inferior direito).

---

**Status**: ✅ Produção Ready  
**Versão**: 2.0 Optimized  
**Última atualização**: 30/01/2026  
**© 2026 VALDENILSON ROCHA - Todos os direitos reservados**
