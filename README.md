# 🏢 CorretorPRO

> Sistema completo de gestão para corretores de imóveis - Multiplataforma

[![React](https://img.shields.io/badge/React-19.2.0-blue.svg)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Capacitor](https://img.shields.io/badge/Capacitor-6.0-blue.svg)](https://capacitorjs.com/)
[![License](https://img.shields.io/badge/License-Private-red.svg)]()

## 📱 Plataformas Suportadas

<div align="center">

| Windows | Android | iOS |
|---------|---------|-----|
| ✅ Web  | ✅ Nativo | ✅ Nativo |
| Chrome, Edge, Firefox | Android 5.1+ | iOS 13.0+ |

</div>

---

## 🚀 Início Rápido

### 📝 Pré-requisitos

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** ou **yarn**
- **Para Android:** Android Studio + Android SDK
- **Para iOS:** macOS + Xcode 14+ + CocoaPods

### ⚡ Instalação Rápida (Windows)

```powershell
# Clone o repositório (se aplicável)
git clone <repo-url>
cd CorretorPRO

# Execute o script de setup automatizado
.\setup-mobile.ps1
```

### 🐧 Instalação Rápida (macOS/Linux)

```bash
# Clone o repositório (se aplicável)
git clone <repo-url>
cd CorretorPRO

# Torne o script executável e execute
chmod +x setup-mobile.sh
./setup-mobile.sh
```

### 🔧 Instalação Manual

```bash
# 1. Instalar dependências do backend
cd backend
npm install

# 2. Instalar dependências do frontend
cd ../frontend
npm install

# 3. Inicializar Capacitor
npx cap init "CorretorPRO" "com.corretorpro.app"

# 4. Adicionar plataformas (escolha)
npx cap add android  # Para Android
npx cap add ios      # Para iOS (apenas macOS)
```

---

## 💻 Desenvolvimento

### Web (Windows)

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Acesse: **http://localhost:5173**

### Android

```bash
cd frontend
npm run android
```

Isso irá:
1. ✅ Fazer build do projeto
2. ✅ Sincronizar com Android
3. ✅ Abrir Android Studio

### iOS (apenas macOS)

```bash
cd frontend
npm run ios
```

Isso irá:
1. ✅ Fazer build do projeto
2. ✅ Sincronizar com iOS
3. ✅ Abrir Xcode

---

## 📂 Estrutura do Projeto

```
CorretorPRO/
│
├── 📁 backend/                 # API Node.js + Express
│   ├── server.js              # Servidor principal
│   ├── controllers/           # Controladores
│   ├── models/                # Modelos MongoDB
│   ├── routes/                # Rotas da API
│   └── config/                # Configurações
│
├── 📁 frontend/               # React + Vite + Capacitor
│   ├── src/
│   │   ├── screens/          # Telas do aplicativo
│   │   ├── components/       # Componentes React
│   │   ├── services/         # Serviços de API
│   │   ├── config/           # Configurações (API, etc)
│   │   └── hooks/            # Hooks personalizados
│   │
│   ├── android/              # Projeto Android (gerado)
│   ├── ios/                  # Projeto iOS (gerado)
│   └── capacitor.config.ts   # Config Capacitor
│
└── 📄 docs/                   # Documentação
```

---

## 📚 Documentação

| Documento | Descrição |
|-----------|-----------|
| **[READY_TO_GO.md](READY_TO_GO.md)** | ⭐ Guia de início rápido |
| **[MULTIPLATFORM_GUIDE.md](MULTIPLATFORM_GUIDE.md)** | 📖 Guia completo multiplataforma |
| **[QUICK_COMMANDS.md](QUICK_COMMANDS.md)** | ⚡ Comandos úteis |
| **[VISUAL_GUIDE.md](VISUAL_GUIDE.md)** | 🎨 Guia visual |
| **[CHECKLIST.md](CHECKLIST.md)** | ✅ Checklist de setup |
| **[INDICE_DOCS.md](INDICE_DOCS.md)** | 📋 Índice completo |

---

## 🛠️ Tecnologias

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **MongoDB** - Banco de dados
- **Mongoose** - ODM
- **JWT** - Autenticação

### Frontend
- **React** 19.2 - Library UI
- **Vite** - Build tool
- **React Router** - Roteamento
- **Capacitor** 6.0 - Framework multiplataforma

### Mobile
- **Android** - API 22+
- **iOS** - iOS 13.0+

---

## 🎯 Funcionalidades

✅ Gestão de clientes  
✅ Gestão de propriedades  
✅ Dashboard com métricas  
✅ Autenticação e autorização  
✅ Sistema de assinaturas  
✅ Geração de conteúdo com IA  
✅ **Multiplataforma (Web, Android, iOS)**  
✅ **Detecção automática de plataforma**  
✅ **URLs de API dinâmicas**  

---

## 🚀 Scripts Disponíveis

### Frontend

```bash
# Desenvolvimento
npm run dev              # Servidor de desenvolvimento web
npm run dev:network      # Dev com acesso na rede

# Build
npm run build            # Build para produção web
npm run build:android    # Build e sync Android
npm run build:ios        # Build e sync iOS

# Mobile
npm run android          # Build e abrir Android Studio
npm run ios              # Build e abrir Xcode

# Capacitor
npm run cap:sync         # Sincronizar plataformas
npm run cap:open:android # Abrir Android Studio
npm run cap:open:ios     # Abrir Xcode
```

### Backend

```bash
npm start    # Iniciar servidor produção
npm run dev  # Iniciar com nodemon (dev)
```

---

## 🌐 Configuração de Rede

O app detecta automaticamente a plataforma e usa a URL correta:

| Plataforma | URL Backend |
|------------|-------------|
| Web (local) | `http://localhost:5000` |
| Web (rede) | `http://192.168.1.112:5000` |
| Android Emulador | `http://10.0.2.2:5000` |
| Android Dispositivo | `http://SEU_IP:5000` |
| iOS Simulador | `http://localhost:5000` |
| iOS Dispositivo | `http://SEU_IP:5000` |

Para testar em dispositivo físico, edite:
- **Arquivo:** `frontend/src/config/api.config.js`
- **Linha:** `const NETWORK_URL = 'http://SEU_IP:5000';`

---

## 🐛 Solução de Problemas

### Erro: "Unable to connect to backend"

1. ✅ Verifique se o backend está rodando: `cd backend && npm start`
2. ✅ Verifique a URL em `frontend/src/config/api.config.js`
3. ✅ Teste a API: `curl http://localhost:5000/api`

### Android: "Cleartext HTTP not permitted"

- ✅ Verificar `capacitor.config.ts` → `allowMixedContent: true`

### Build falhando

```bash
# Limpar cache
rm -rf node_modules package-lock.json
npm install

# Android
cd android && ./gradlew clean

# iOS
cd ios/App && rm -rf DerivedData
```

**Para mais problemas:** Consulte [MULTIPLATFORM_GUIDE.md](MULTIPLATFORM_GUIDE.md#solucao-de-problemas)

---

## 📦 Deploy

### Web (Produção)

```bash
cd frontend
npm run build
# Deploy da pasta dist/ para servidor
```

### Android (Google Play)

1. Gerar keystore
2. Configurar signing
3. Build release: `cd android && ./gradlew bundleRelease`
4. Upload para Play Console

### iOS (App Store)

1. Configurar certificados no Xcode
2. Product → Archive
3. Validate and Upload
4. Enviar para App Store Connect

**Guia completo:** [MULTIPLATFORM_GUIDE.md](MULTIPLATFORM_GUIDE.md#deploy-para-producao)

---

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-feature`
3. Commit: `git commit -m 'Adiciona nova feature'`
4. Push: `git push origin feature/nova-feature`
5. Abra um Pull Request

---

## 📝 Licença

Este projeto é privado e proprietário.

---

## 👥 Equipe

Desenvolvido para corretores profissionais que buscam eficiência e mobilidade.

---

## 📞 Suporte

- 📖 [Documentação Completa](INDICE_DOCS.md)
- 🐛 [Reportar Bug](issues)
- 💡 [Sugerir Feature](issues)

---

## 🎯 Roadmap

- [x] Sistema web funcional
- [x] Suporte Android
- [x] Suporte iOS
- [ ] Push Notifications
- [ ] Modo Offline
- [ ] Sincronização automática
- [ ] Camera integration
- [ ] Geolocation
- [ ] Biometria

---

## ⭐ Agradecimentos

Construído com:
- [React](https://react.dev/)
- [Capacitor](https://capacitorjs.com/)
- [Vite](https://vitejs.dev/)
- [Node.js](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/)

---

<div align="center">

**🏢 CorretorPRO - Gestão Profissional de Imóveis**

*Desenvolvido com ❤️ para corretores*

[Documentação](INDICE_DOCS.md) • [Início Rápido](READY_TO_GO.md) • [Guia Visual](VISUAL_GUIDE.md)

</div>
#   C o r r e t o r P R O - I n f i n t y  
 