# 🎨 Design System 2026 - Frontend

Design system moderno e profissional para o CorretorPRO, com foco em mobile-first e componentes reutilizáveis.

## 🚀 Início Rápido

### 1. Instalar Dependências

```bash
npm install
```

As dependências principais já incluem:
- ✅ Tailwind CSS 3.x
- ✅ Lucide React (ícones)
- ✅ PostCSS + Autoprefixer

### 2. Iniciar Servidor

```bash
npm run dev
```

Acesse: http://localhost:5173

### 3. Ver Telas de Exemplo

- **Meu Dia**: http://localhost:5173/meu-dia
- **Espelho de Vendas**: http://localhost:5173/espelho-vendas
- **Coach de IA**: http://localhost:5173/coach-ia

## 📦 Componentes Disponíveis

Importe de `./components/ui`:

```jsx
import { 
  Button,          // Botões primary/secondary
  Card,            // Cards com shadow
  Input,           // Input fields
  Textarea,        // Área de texto
  Checkbox,        // Checkbox customizado
  Badge,           // Tags e badges
  FAB,             // Floating Action Button
  BottomNavigation // Navegação inferior
} from './components/ui';
```

## 🎨 Cores do Sistema

Todas disponíveis no Tailwind:

```jsx
className="bg-primary"        // #0A60FF - Azul Profissional
className="text-success"      // #22C55E - Verde Sucesso
className="border-error"      // #DE350B - Vermelho Erro
className="bg-warning"        // #FFAB00 - Amarelo Aviso
className="bg-background"     // #F4F5F7 - Cinza Claro
className="bg-surface"        // #FFFFFF - Branco
className="text-text-main"    // #172B4D - Texto Principal
className="text-text-secondary" // #42526E - Texto Secundário
```

## 🧩 Exemplo Básico

```jsx
import React from 'react';
import { Button, Card, Input } from './components/ui';
import { Plus } from 'lucide-react';

function MeuComponente() {
  return (
    <div className="min-h-screen bg-background p-4">
      <Card padding="md">
        <h1 className="text-2xl font-bold text-text-main mb-4">
          Título
        </h1>
        
        <Input 
          label="Nome"
          placeholder="Digite seu nome"
        />
        
        <div className="flex gap-2 mt-4">
          <Button variant="primary">
            <Plus size={20} className="mr-2" />
            Salvar
          </Button>
          <Button variant="secondary">
            Cancelar
          </Button>
        </div>
      </Card>
    </div>
  );
}
```

## 📱 Telas Implementadas

### 1. MeuDiaScreen.jsx
Dashboard com KPIs, tarefas e FAB.

```jsx
import MeuDiaScreen from './screens/MeuDiaScreen';
```

### 2. EspelhoVendasScreen.jsx
Grid de unidades por status (Disponível/Reservado/Vendido).

```jsx
import EspelhoVendasScreen from './screens/EspelhoVendasScreen';
```

### 3. CoachIAScreen.jsx
Feed de insights de IA com 3 tipos de cards.

```jsx
import CoachIAScreen from './screens/CoachIAScreen';
```

## 🎯 Ícones (Lucide React)

```jsx
import { 
  Home, Users, Building2, User,
  Plus, Search, Calendar, Check,
  Lightbulb, Brain 
} from 'lucide-react';

// Uso
<Home size={24} strokeWidth={2} />
<Plus className="text-primary" />
```

[Ver todos os ícones →](https://lucide.dev/)

## 📐 Espaçamento (Escala de 8px)

```jsx
className="p-1"  // 8px
className="p-2"  // 16px
className="p-3"  // 24px
className="p-4"  // 32px
className="gap-3" // 24px entre elementos
```

## 🔧 Scripts Disponíveis

```bash
npm run dev              # Servidor de desenvolvimento
npm run dev:network      # Dev com acesso via rede (LAN)
npm run build            # Build para produção
npm run build:android    # Build + sync Android
npm run build:ios        # Build + sync iOS
npm run android          # Build completo + abrir Android Studio
npm run ios              # Build completo + abrir Xcode
```

## 📚 Documentação Completa

Todos os arquivos estão na raiz do projeto:

- **[DESIGN_SYSTEM_VISUAL_INDEX.md](../DESIGN_SYSTEM_VISUAL_INDEX.md)** - Índice visual completo
- **[DESIGN_SYSTEM_DOCUMENTATION.md](../DESIGN_SYSTEM_DOCUMENTATION.md)** - Documentação técnica
- **[DESIGN_SYSTEM_QUICK_START.md](../DESIGN_SYSTEM_QUICK_START.md)** - Guia de instalação
- **[DESIGN_SYSTEM_SUMMARY.md](../DESIGN_SYSTEM_SUMMARY.md)** - Resumo da implementação

## 💡 Exemplos Práticos

Veja exemplos completos de uso em:

```
src/examples/ComponentExamples.jsx
```

Inclui:
- ✅ Formulário de novo cliente
- ✅ Lista com filtro
- ✅ Cards de propriedade
- ✅ Modal de confirmação
- ✅ Timeline de atividades

## 🎨 Configuração Tailwind

O arquivo `tailwind.config.js` já está configurado com:

- ✅ Cores customizadas
- ✅ Font family (Inter)
- ✅ Border radius (8px)
- ✅ Box shadow customizado
- ✅ Espaçamento em múltiplos de 8px
- ✅ Transições (200ms)

## 📱 Responsividade

Mobile-first por padrão. Breakpoints:

```jsx
// Mobile (padrão)
className="grid-cols-1"

// Tablet (768px+)
className="md:grid-cols-2"

// Desktop (1024px+)
className="lg:grid-cols-3"
```

## ✅ Próximos Passos

1. Integrar com rotas do React Router
2. Conectar com APIs do backend
3. Adicionar estados globais (Context/Redux)
4. Implementar testes (Jest + React Testing Library)
5. Otimizar performance (lazy loading)

## 🆘 Problemas Comuns

**Classes Tailwind não funcionam:**
- Reinicie o servidor: `npm run dev`
- Verifique se `index.css` tem `@tailwind` directives

**Ícones não aparecem:**
- Verifique instalação: `npm install lucide-react`

**Hot reload lento:**
- Delete `node_modules/.vite` e reinicie

## 📞 Suporte

- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Lucide Icons](https://lucide.dev/)
- [React Router](https://reactrouter.com/)
- [Capacitor Docs](https://capacitorjs.com/docs)

---

**Desenvolvido com ❤️ para CorretorPRO**  
**Versão**: 1.0.0 | **Data**: 28 de Janeiro de 2026
