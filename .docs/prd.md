# PRD – Chat Offline (Single Window)

## 1. Visão Geral

Chat de janela única onde um único usuário alterna entre dois papéis — **Usuário** e **Bot** — por meio de um toggle. As mensagens enviadas como Usuário alinham à direita; as enviadas como Bot alinham à esquerda. O envio é sempre manual. Sem persistência e sem API externa neste momento.

## 2. Stack

| Camada       | Tecnologia          |
| ------------ | ------------------- |
| Framework    | React 19            |
| Build        | Vite 8              |
| Linguagem    | TypeScript 6        |
| Estilização  | Tailwind CSS 4      |
| Ícones       | Lucide React        |

## 3. Estrutura de Diretórios

```
src/
├── types/          # type aliases (não usar interface)
│   └── chat.ts
├── components/     # todos os componentes
│   ├── ChatCard.tsx
│   ├── ChatMessage.tsx
│   ├── ChatHistory.tsx
│   ├── ChatInput.tsx
│   ├── ChatEmptyState.tsx
│   └── ToggleSwitch.tsx
├── services/       # chamadas externas (futuro)
├── App.tsx
├── main.tsx
└── index.css
```

## 4. Modelo de Dados (`src/types/chat.ts`)

```ts
export type Sender = 'user' | 'bot'

export type Message = {
  id: string
  sender: Sender
  text: string
  timestamp: number
}
```

- `id`: identificador único (`crypto.randomUUID()`).
- `timestamp`: `Date.now()` no momento do envio.

## 5. Estado da Aplicação

- **Estado persistente**: array `Message[]` no `App` (sem persistência em disco).
- **Estado transitório**:
  - `toggle: Sender` — quem está enviando a mensagem.
  - `inputValue: string` — valor atual da textarea.
  - `isSending: boolean` — indica se há delay de bot em andamento.

## 6. Especificações Visuais (Referência)

| Elemento                 | Especificação                                                          |
| ------------------------ | ---------------------------------------------------------------------- |
| Fundo da página          | Cinza amarronzado (`bg-stone-200`)                                     |
| Card do chat             | `max-w-2xl`, centralizado (`mx-auto`), cantos arredondados, sombra     |
| Altura do card           | `h-[600px]` ou `h-[80vh]`, scroll interno no histórico                 |
| Mensagens Usuário        | Alinhadas à direita, fundo azul (estilo bolha)                         |
| Mensagens Bot            | Alinhadas à esquerda, fundo cinza (estilo bolha)                       |
| Avatar                   | Ícone circular ao lado de cada mensagem (user: `User`, bot: `Bot`)    |
| Input (textarea)         | Fixo na parte inferior do card, altura auto-resize (1–4 linhas)        |
| Botão Enviar             | Dentro da área do input, à direita                                     |
| Toggle                   | Tipo switch, labels User ↔ Bot, ícones de pessoa e robô               |
| Borda do input (modo bot)| `ring-2 ring-purple-500` quando toggle = bot                           |
| Timestamp                | Abaixo do texto da mensagem, formato `HH:mm`                           |
| Animação de entrada      | Fade-in suave na nova mensagem                                         |

## 7. Estados da UI (Referência)

| Estado               | Comportamento                                                                 |
| -------------------- | ----------------------------------------------------------------------------- |
| **Vazio**            | `messages.length === 0`: placeholder centralizado no histórico.               |
| **Digitando (bot)**  | Delay de 300–600ms com indicador "Digitando…" antes da mensagem aparecer.    |
| **Input vazio**      | Botão Enviar desabilitado (`opacity-50 cursor-not-allowed`).                  |
| **Input preenchido** | Botão Enviar habilitado, cor de destaque.                                     |
| **Modo Bot ativo**   | Borda colorida no input + label "Enviando como Bot".                          |

## 8. Componentes e Props (Referência)

| Componente         | Props                                                                    | Responsabilidade                                                   |
| ------------------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `App`              | —                                                                        | Owner do estado global, renderiza `ChatCard`.                      |
| `ChatCard`         | `messages`, `onSend`, `toggle`, `onToggle`, `isSending`, `inputValue`, `onInputChange` | Layout do card: histórico + input.                                 |
| `ChatHistory`      | `messages`, `isSending`                                                  | Lista mensagens ou empty state. Auto-scroll.                       |
| `ChatMessage`      | `message: Message`                                                       | Avatar + bolha + timestamp. Alinhamento por `sender`.              |
| `ChatInput`        | `value`, `onChange`, `onSend`, `toggle`, `onToggle`, `disabled`          | Textarea + botão enviar + toggle.                                  |
| `ChatEmptyState`   | —                                                                        | Ícone + texto quando sem mensagens.                                |
| `ToggleSwitch`     | `value: Sender`, `onChange: (v: Sender) => void`                         | Switch visual User ↔ Bot.                                          |

---

## 9. Fases de Implementação

---

### Fase 1 — Fundação: Tipos e Layout Base

**Objetivo:** Estruturar o projeto com os tipos base e o esqueleto visual (fundo + card centralizado). Nenhuma interação ainda.

**Escopo:**
- Instalar `lucide-react`
- Criar `src/types/chat.ts`
- Criar estrutura de diretórios (`components/`, `services/`)
- Atualizar `App.tsx` com o layout base (fundo cinza amarronzado + card `max-w-2xl`)
- Ajustar `index.css` se necessário

**Não escopo:** Input, toggle, mensagens, qualquer interação.

#### Commits — Fase 1

| # | Commit | O que inclui |
|---|--------|-------------|
| 1.1 | `chore: add lucide-react and define chat types` | `package.json` atualizado, `src/types/chat.ts` criado com `Sender` e `Message` |
| 1.2 | `feat: add base layout with centered card` | `App.tsx` com fundo `bg-stone-200`, card `max-w-2xl mx-auto rounded-xl shadow`, altura fixa |

#### Critérios de Aceite — Fase 1

- [X] `npm run dev` sobe sem erros.
- [X] Fundo da página é cinza amarronzado (`bg-stone-200`).
- [X] Card branco centralizado visível com `max-w-2xl`, borda arredondada e sombra.
- [X] Tipos `Sender` e `Message` exportados corretamente de `src/types/chat.ts`.
- [X] `Sender` é o union type `'user' | 'bot'`.
- [X] `Message` tem os campos `id: string`, `sender: Sender`, `text: string`, `timestamp: number`.
- [X] Estrutura `src/types/` e `src/components/` existe.

---

### Fase 2 — Input e Toggle

**Objetivo:** Construir a área de input funcional com toggle User/Bot. Ainda sem histórico de mensagens — o foco é apenas a parte inferior do chat.

**Escopo:**
- `ToggleSwitch` — switch visual com ícones e labels
- `ChatInput` — textarea + botão enviar + toggle integrado
- Estado local no `App`: `inputValue`, `toggle`
- Lógica de desabilitar botão quando input vazio/whitespace
- Comportamento de teclado: `Enter` envia, `Shift+Enter` quebra linha
- Borda destacada no input quando toggle = bot
- Label "Enviando como Bot" visível no modo bot

**Não escopo:** Histórico de mensagens, envio real, delay de bot.

#### Commits — Fase 2

| # | Commit | O que inclui |
|---|--------|-------------|
| 2.1 | `feat: add ToggleSwitch component` | `ToggleSwitch.tsx`: switch User/Bot com ícones `User`/`Bot` do Lucide, `role="switch"`, `aria-checked` |
| 2.2 | `feat: add ChatInput with textarea, send button, and keyboard behavior` | `ChatInput.tsx`: textarea auto-resize (1–4 linhas), botão enviar com `Send`, integração com `ToggleSwitch`, borda roxa no modo bot, label condicional |

#### Critérios de Aceite — Fase 2

- [X] Toggle alterna visualmente entre "User" e "Bot".
- [X] Ícone de pessoa (`User`) aparece no lado User; ícone de robô (`Bot`) no lado Bot.
- [X] Textarea aceita digitação e expande/contrai conforme conteúdo (1 a 4 linhas).
- [X] Botão Enviar fica `disabled` + `opacity-50` quando `input.trim() === ''`.
- [X] Botão Enviar fica habilitado com cor de destaque quando há texto.
- [X] Pressionar `Enter` (sem Shift) dispara o callback de envio.
- [X] Pressionar `Shift+Enter` insere quebra de linha (`\n`) sem enviar.
- [X] Quando toggle = bot, textarea ganha `ring-2 ring-purple-500`.
- [X] Quando toggle = bot, label "Enviando como Bot" aparece.
- [X] Toggle tem `role="switch"` e `aria-checked` correto.
- [X] `npm run build` compila sem erros (TypeScript satisfeito).

---

### Fase 3 — Exibição de Mensagens e Histórico

**Objetivo:** Construir toda a camada de exibição de mensagens. Ao final desta fase, o chat renderiza mensagens mockadas com layout final — mas ainda sem envio real.

**Escopo:**
- `ChatMessage` — avatar, bolha de texto, timestamp, alinhamento
- `ChatHistory` — lista scrollável, auto-scroll ao receber nova mensagem
- `ChatEmptyState` — placeholder quando array vazio
- `ChatCard` — composição final: histórico em cima, input embaixo
- Mock de mensagens no `App` para visualização durante desenvolvimento

**Não escopo:** Envio real de mensagens a partir do input, delay de bot.

#### Commits — Fase 3

| # | Commit | O que inclui |
|---|--------|-------------|
| 3.1 | `feat: add ChatMessage with avatar, bubble alignment, and timestamp` | `ChatMessage.tsx`: bolha azul (user) / cinza (bot), avatar circular, timestamp `HH:mm`, alinhamento condicional |
| 3.2 | `feat: add ChatHistory with auto-scroll and ChatEmptyState` | `ChatHistory.tsx` + `ChatEmptyState.tsx`: lista com `useRef`/`scrollIntoView`, placeholder para array vazio |
| 3.3 | `feat: add ChatCard composing history and input` | `ChatCard.tsx`: layout flex-col com `ChatHistory` (flex-1, overflow-y-auto) e `ChatInput` fixo no rodapé |

#### Critérios de Aceite — Fase 3

- [X] Mensagens de usuário alinham à direita com fundo azul e avatar de pessoa.
- [X] Mensagens de bot alinham à esquerda com fundo cinza e avatar de robô.
- [X] Avatar aparece como círculo ao lado de cada bolha de mensagem.
- [X] Timestamp aparece abaixo de cada mensagem no formato `HH:mm` (ex.: `14:32`).
- [X] Histórico exibe scrollbar quando mensagens excedem a altura do card.
- [X] Ao receber nova mensagem, scroll desce automaticamente até o fim.
- [X] Estado vazio mostra ícone e texto "Nenhuma mensagem ainda. Digite algo para começar." quando `messages.length === 0`.
- [X] `ChatCard` ocupa altura definida (`h-[600px]` ou `h-[80vh]`) com input fixo na base.
- [X] Layout não quebra em viewports ≥ 640px (card respeita `max-w-2xl`).

---

### Fase 4 — Fluxo de Envio e Simulação de Bot

**Objetivo:** Conectar input ao histórico. Envio real como User (imediato) e como Bot (com delay + typing indicator). Esta é a fase que entrega a funcionalidade principal completa.

**Escopo:**
- Lógica de `handleSend` no `App` — cria objeto `Message`, adiciona ao array
- Envio como User: mensagem aparece imediatamente
- Envio como Bot: ativa `isSending`, mostra indicador "Digitando…", espera 300–600ms, insere mensagem
- Limpeza do input após envio
- Resposta mockada do bot (texto fixo ou eco)

**Não escopo:** Animações de entrada, ajustes finos de acessibilidade.

#### Commits — Fase 4

| # | Commit | O que inclui |
|---|--------|-------------|
| 4.1 | `feat: wire message sending flow with state management` | `App.tsx`: `handleSend` conectando `ChatInput` → array `messages`, envio como User imediato, envio como Bot com `setTimeout` e resposta mockada, limpeza de input |
| 4.2 | `feat: add bot typing indicator with simulated delay` | Indicador "Digitando…" no histórico (bolha cinza com 3 pontos animados), `isSending` controla exibição, delay de 300–600ms antes da resposta |

#### Critérios de Aceite — Fase 4

- [X] Digitar texto e pressionar Enter (ou clicar Enviar) como **User**:
  - [X] Mensagem aparece imediatamente no lado direito do histórico.
  - [X] Input é limpo.
  - [X] Toggle mantém o valor "User".
- [X] Digitar texto e enviar como **Bot**:
  - [X] Indicador "Digitando…" aparece no lado esquerdo (bolha cinza com animação de 3 pontos).
  - [X] Input e botão ficam desabilitados durante o delay.
  - [X] Após 300–600ms, a bolha de "Digitando…" é substituída pela mensagem do bot.
  - [X] Input é limpo e reabilitado.
  - [X] Toggle mantém o valor "Bot".
- [X] Bot responde com texto previsível (ex.: eco da mensagem ou resposta mockada fixa).
- [X] Histórico rola automaticamente para cada nova mensagem (user, typing, bot).
- [X] Não é possível enviar mensagem vazia ou só com espaços.
- [X] `npm run build` compila sem erros.

---

### Fase 5 — Polimento Visual e Acessibilidade

**Objetivo:** Ajustes finos de UX: animação de entrada nas mensagens, refinar acessibilidade e garantir consistência visual.

**Escopo:**
- Animação fade-in nas novas mensagens
- Ajustes de spacing, cores, tipografia
- Verificação completa de acessibilidade (aria-labels, roles, contraste)
- Revisão do auto-resize da textarea
- Limpeza de código morto / comentários

**Não escopo:** Novas funcionalidades, persistência, temas.

#### Commits — Fase 5

| # | Commit | O que inclui |
|---|--------|-------------|
| 5.1 | `feat: add fade-in animation on new messages` | Animação CSS/Tailwind (`animate-fadeIn` ou `transition-opacity`) nas entradas de `ChatMessage` |
| 5.2 | `fix: polish spacing, colors, and accessibility` | Ajustes de padding/margin, verificação de contraste, `aria-label` no textarea e botão enviar, refinamento dos estados disabled |

#### Critérios de Aceite — Fase 5

- [X] Novas mensagens entram com transição suave de opacidade (fade-in).
- [X] Textarea tem `aria-label="Digite sua mensagem"`.
- [X] Botão Enviar tem `aria-label="Enviar mensagem"` e `aria-disabled` quando desabilitado.
- [X] Toggle tem `role="switch"` e `aria-checked` refletindo o estado atual.
- [X] Cores de bolha têm contraste suficiente (texto legível sobre fundo azul e cinza).
- [X] Espaçamento entre mensagens é consistente.
- [X] Card não colapsa ou quebra em viewports menores (teste manual em 375px+).
- [X] `npm run build` compila sem warnings.

---

## 10. Fora do Escopo (v1)

- Persistência (localStorage, IndexedDB).
- API externa / integração com LLM.
- Múltiplos usuários / salas.
- Edição ou exclusão de mensagens.
- Limpeza do histórico.
- Temas (dark mode).
- Testes automatizados.
- Internacionalização (i18n).
- Tratamento de erro (toasts).
- Responsividade mobile dedicada (apenas card fluido, sem breakpoints especiais).
