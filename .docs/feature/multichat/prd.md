# PRD: Multi-Chat — Transformar Single Chat em Multi Chat

**Status:** Aprovado
**Data:** 2026-07-02
**Input:** [brain-dump.md](./brain-dump.md)

---

## Objetivo

Transformar a aplicação atual (single chat) em um sistema multi-chat com:

- Gerenciamento de estado via **Zustand**
- Múltiplos chats independentes, cada um com seu próprio histórico de mensagens
- **Sidebar** com lista de chats + botão de novo chat
- **Responsivo** desde o início: sidebar recolhida no mobile com botão hamburger
- **CRUD completo** de chats: criar, renomear, deletar
- **Toggle global** de User/Bot mantido
- Persistência apenas em memória (sem localStorage)

---

## Decisões de Design

| Decisão | Escolha | Justificativa |
|---|---|---|
| Persistência | Apenas memória | Simplicidade inicial; sem preocupação com serialização/hydratação |
| Nome dos chats | Automático (1ª mensagem) | UX fluida: o título deriva do conteúdo |
| Ações nos chats | Criar, renomear, deletar | CRUD completo para flexibilidade do usuário |
| Toggle User/Bot | Global (não por chat) | Simplifica o estado; toggle é uma preferência do modo de envio, não do chat |
| Gerenciamento de estado | Zustand | Leve, simples, sem boilerplate; especificado no brain-dump |
| Roteamento | State-driven (sem router) | App pequeno; uma store + condicional no App é suficiente |
| Mock data inicial | Sim, como estado inicial da store | Facilita desenvolvimento e testes visuais |

---

## Tasks

### T1 — Setup do Zustand

**Objetivo:** Instalar e configurar o Zustand no projeto.

- [ ] `pnpm add zustand`
- [ ] Criar diretório `src/stores/`
- [ ] Verificar que `pnpm dev` compila sem erros após a instalação

**Dependências:** Nenhuma
**Arquivos afetados:** `package.json`, `pnpm-lock.yaml`, `src/stores/` (novo)

---

### T2 — Expandir tipos de dados

**Objetivo:** Adicionar o tipo `Chat` e ajustar os tipos existentes para suportar múltiplos chats.

**Arquivo:** `src/types/chat.ts`

- [ ] Adicionar tipo `Chat`:
  ```ts
  export type Chat = {
    id: string
    title: string
    messages: Message[]
    createdAt: number
  }
  ```
- [ ] Manter tipos existentes `Sender` e `Message` sem alterações
- [ ] Verificar que tipos compilam (`pnpm build` ou `tsc --noEmit`)

**Dependências:** T1
**Arquivos afetados:** `src/types/chat.ts`

---

### T3 — Criar store Zustand (`chatStore`)

**Objetivo:** Implementar a store central com todas as ações para gerenciar chats e mensagens.

**Arquivo:** `src/stores/chatStore.ts`

- [ ] Definir interface da store:
  ```ts
  interface ChatStore {
    chats: Chat[]
    activeChatId: string | null
    toggle: Sender

    // Chat CRUD
    createChat: () => string
    deleteChat: (id: string) => void
    renameChat: (id: string, title: string) => void
    setActiveChat: (id: string | null) => void

    // Messages
    sendMessage: (chatId: string, text: string) => void

    // Toggle
    setToggle: (sender: Sender) => void
  }
  ```
- [ ] `createChat()`: gera `id` via `crypto.randomUUID()`, título inicial `"Nova conversa"`, array `messages` vazio, `createdAt: Date.now()`. **Não** define como `activeChatId`.
- [ ] `deleteChat(id)`: remove o chat do array. Se for o chat ativo, limpa `activeChatId`.
- [ ] `renameChat(id, title)`: atualiza `title` do chat.
- [ ] `setActiveChat(id)`: define qual chat está aberto.
- [ ] `sendMessage(chatId, text)`:
  - Cria `Message` com `sender: toggle` (global), `text`, `timestamp: Date.now()`
  - Adiciona ao array `messages` do chat correspondente
  - Se for a **primeira mensagem** do chat, atualiza `title` com o texto truncado (máx. ~50 chars)
  - Se `sender === 'bot'`, aplica delay aleatório (300–600ms) antes de inserir a mensagem (simular digitação)
- [ ] Estado inicial: mock data com 1 chat de exemplo (usando os `MOCK_MESSAGES` atuais como base)
- [ ] Exportar hook `useChatStore` com selectors para evitar re-renders desnecessários

**Dependências:** T2
**Arquivos afetados:** `src/stores/chatStore.ts` (novo)

---

### T4 — Migrar App.tsx para usar a store

**Objetivo:** Substituir o estado local do `App` pelo consumo da store Zustand.

**Arquivo:** `src/App.tsx`

- [ ] Remover todos os `useState` e `useRef` relacionados a chat
- [ ] Consumir da store:
  - `activeChatId`, `toggle` para controle de UI
  - `chats` para encontrar o chat ativo
- [ ] Lógica de envio agora delegada para `sendMessage(chatId, text)` da store
- [ ] O timer do bot (delay) agora reside na store (ação assíncrona no Zustand)
- [ ] O `App` deve decidir qual view renderizar:
  - Se `activeChatId === null` → mostrar **landing state** (nenhum chat aberto)
  - Se `activeChatId` definido → mostrar o chat correspondente
- [ ] Manter mock data como estado inicial da store (não mais no componente)

**Dependências:** T3
**Arquivos afetados:** `src/App.tsx`

---

### T5 — Criar componente Sidebar

**Objetivo:** Criar a barra lateral com a lista de chats e botão de novo chat.

**Arquivo:** `src/components/Sidebar.tsx` (novo)

- [ ] Lista de chats ordenada por `createdAt` decrescente (mais recente primeiro)
- [ ] Cada item mostra:
  - Título do chat (truncado se longo, ~30 chars)
  - Indicador visual se é o chat ativo (highlight/destaque)
  - Data/hora formatada de forma relativa ("agora", "há 5 min", "há 1h", etc.)
- [ ] Botão "Novo chat" no topo (ícone `+` com label)
  - Ao clicar: chama `createChat()` e depois `setActiveChat(id)`
- [ ] Ações por chat (menu de 3 pontos ou hover):
  - **Renomear**: inline edit (clica no título, vira input, Enter confirma, Escape cancela)
  - **Deletar**: botão com ícone de lixeira, com confirmação simples (alerta nativo ou toggle de confirmação inline)
- [ ] Header da sidebar: nome do app "Offline Chat" ou ícone

**Estilo:**
- Largura fixa: `w-72` (288px) no desktop
- Altura: `h-full` (100vh)
- Background: `bg-white` com `border-r`
- Item ativo: `bg-blue-50` com borda esquerda azul
- Scroll vertical se muitos chats

**Dependências:** T3
**Arquivos afetados:** `src/components/Sidebar.tsx` (novo)

---

### T6 — Criar layout responsivo (Sidebar + Chat)

**Objetivo:** Implementar o layout que combina Sidebar e área de chat com comportamento responsivo.

**Arquivo:** `src/App.tsx` (refatorar layout), `src/components/ChatLayout.tsx` (novo, opcional)

- [ ] **Desktop** (`md:` para cima):
  - Sidebar fixa à esquerda (`w-72`)
  - Área de chat ocupa o restante (`flex-1`)
  - Ambos visíveis simultaneamente
- [ ] **Mobile** (`< md:`):
  - Sidebar escondida por padrão
  - Apenas a área de chat visível
  - Botão hamburger no header do chat para abrir sidebar
  - Sidebar abre como overlay/drawer com backdrop escuro
  - Fechar sidebar ao:
    - Clicar no backdrop
    - Selecionar um chat
    - Clicar no botão fechar (X)

- [ ] O header do app deve ser ajustado:
  - Mobile: botão hamburger + título do chat ativo (ou "Offline Chat" se nenhum)
  - Desktop: pode manter título ou ficar vazio (sidebar já tem identidade)

**Componentes envolvidos:**
- `App.tsx` — gerencia o estado de sidebar aberta/fechada no mobile
- Estado local `sidebarOpen: boolean` (não precisa ir pra store — é UI efêmero)

**Dependências:** T4, T5
**Arquivos afetados:** `src/App.tsx`, `src/components/ChatLayout.tsx` (novo)

---

### T7 — Criar estado de "Nenhum chat aberto" (Landing)

**Objetivo:** Quando nenhum chat está selecionado, mostrar uma tela de boas-vindas.

**Arquivo:** `src/components/ChatLanding.tsx` (novo) ou reutilizar `ChatEmptyState.tsx`

- [ ] Estado: `activeChatId === null` e `chats.length === 0` → "Crie sua primeira conversa"
- [ ] Estado: `activeChatId === null` e `chats.length > 0` → "Selecione uma conversa ou crie uma nova"
- [ ] Exibir ícone grande (ex: `MessageCircle` ou `MessagesSquare`) + texto
- [ ] Centralizado vertical e horizontalmente

**Dependências:** T4
**Arquivos afetados:** `src/components/ChatLanding.tsx` (novo), `src/App.tsx`

---

### T8 — Ajustar ToggleSwitch para ser global

**Objetivo:** Mover o toggle de dentro do `ChatInput` para o header (ou local global visível).

**Arquivos:** `src/components/ToggleSwitch.tsx`, `src/components/ChatInput.tsx`, `src/App.tsx`

- [ ] Toggle agora fica no **header** (visível independente do chat)
- [ ] `ChatInput` não renderiza mais o toggle — apenas textarea + send button
- [ ] Estado do toggle lido/escrito da store (`useChatStore`)
- [ ] Indicador visual de modo: quando `toggle === 'bot'`, o header mostra um badge "Modo Bot" (estilo sutil)
- [ ] O comportamento de delay ao enviar como bot permanece

**Dependências:** T4
**Arquivos afetados:** `src/App.tsx`, `src/components/ChatInput.tsx`

---

### T9 — Ajustes finos e polish

**Objetivo:** Refinar detalhes de UX e consistência visual.

- [x] Quando cria um novo chat, focar automaticamente o textarea
- [x] Scroll-to-bottom ao trocar de chat (reseta a posição do scroll)
- [x] Sidebar: ao deletar o chat ativo, o próximo chat da lista é selecionado (ou nenhum se lista vazia)
- [x] Sidebar: hover states nos itens (`hover:bg-gray-50`)
- [x] Transições suaves:
  - Sidebar abrindo/fechando no mobile (transform + opacity, ~200ms)
  - Chat trocando (crossfade leve, opcional)
- [x] Confirmar que `ChatEmptyState` funciona dentro do contexto multi-chat (chat selecionado sem mensagens vs. chat com mensagens)
- [x] Verificar acessibilidade básica:
  - Sidebar navegável por tab
  - Botão hamburger com `aria-label`
  - Landmarks apropriados (`<nav>`, `<main>`, etc.)

**Dependências:** T1–T8
**Arquivos afetados:** Diversos

---

### T10 — Verificação final

**Objetivo:** Garantir que tudo compila e funciona.

- [x] `pnpm build` sem erros
- [x] `pnpm dev` e teste manual dos fluxos:
  - Criar novo chat → sidebar atualiza → chat abre
  - Enviar mensagem como User → aparece no chat, título atualiza
  - Enviar mensagem como Bot → delay + typing indicator + aparece
  - Alternar entre chats → cada um preserva suas mensagens
  - Renomear chat via sidebar
  - Deletar chat via sidebar
  - Mobile: sidebar escondida, hamburger abre, backdrop fecha
  - Toggle global funciona independente do chat ativo
- [x] `pnpm lint` sem erros (oxlint com issue pré-existente de native binding — não relacionado ao código)

**Dependências:** T1–T9

---

## Resumo de Arquivos

| Arquivo | Ação | Task |
|---|---|---|
| `package.json` | `pnpm add zustand` | T1 |
| `src/types/chat.ts` | Adicionar tipo `Chat` | T2 |
| `src/stores/chatStore.ts` | **Novo** — store Zustand | T3 |
| `src/App.tsx` | Refatorar para usar store + layout multi-chat | T4, T6, T8 |
| `src/components/Sidebar.tsx` | **Novo** — lista de chats | T5 |
| `src/components/ChatLanding.tsx` | **Novo** — landing state | T7 |
| `src/components/ChatInput.tsx` | Remover toggle (vai pro header) | T8 |
| `src/components/ChatCard.tsx` | Sem alterações estruturais | — |
| `src/components/ChatHistory.tsx` | Sem alterações estruturais | — |
| `src/components/ChatMessage.tsx` | Sem alterações | — |
| `src/components/ChatEmptyState.tsx` | Sem alterações | — |
| `src/components/ToggleSwitch.tsx` | Sem alterações (só muda o local de uso) | T8 |

---

## Fora do Escopo

- Persistência em localStorage (futuro: adicionar middleware `persist` do Zustand)
- Integração com APIs reais de LLM
- Temas (dark mode)
- Drag & drop para reordenar chats
- Exportação de conversas
