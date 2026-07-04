import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Chat, Message, Sender } from '../types/chat'

// ── Mock data (aproveitado do App.tsx atual) ──────────────────────────
const MOCK_MESSAGES: Message[] = [
  {
    id: crypto.randomUUID(),
    sender: 'user',
    text: 'Olá! Como você está?',
    timestamp: Date.now() - 300_000,
  },
  {
    id: crypto.randomUUID(),
    sender: 'bot',
    text: 'Oi! Estou bem, obrigado por perguntar. Como posso ajudar?',
    timestamp: Date.now() - 240_000,
  },
  {
    id: crypto.randomUUID(),
    sender: 'user',
    text: 'Você pode me explicar o que é React?',
    timestamp: Date.now() - 180_000,
  },
  {
    id: crypto.randomUUID(),
    sender: 'bot',
    text: 'Claro! React é uma biblioteca JavaScript para construir interfaces de usuário. Ela permite criar componentes reutilizáveis e gerenciar o estado da aplicação de forma eficiente.',
    timestamp: Date.now() - 120_000,
  },
]

const MOCK_CHAT_ID = crypto.randomUUID()

// ── Helpers ───────────────────────────────────────────────────────────

const randomBotDelay = (): number =>
  Math.floor(Math.random() * 301) + 300 // 300–600ms

/** Trunca texto para ~50 caracteres, com "…" se exceder */
const truncateTitle = (text: string, max = 50): string =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text

// ── Interface da store ────────────────────────────────────────────────

export interface ChatStore {
  chats: Chat[]
  activeChatId: string | null
  toggle: Sender
  isSending: boolean
  inputFocusTrigger: number

  // Chat CRUD
  createChat: () => string
  deleteChat: (id: string) => void
  renameChat: (id: string, title: string) => void
  setActiveChat: (id: string | null) => void

  // Messages
  sendMessage: (chatId: string, text: string) => Promise<void>

  // Toggle
  setToggle: (sender: Sender) => void

  // Focus
  triggerInputFocus: () => void
}

// ── Store ─────────────────────────────────────────────────────────────

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      // ── Estado inicial ────────────────────────────────────────────────
      chats: [
        {
          id: MOCK_CHAT_ID,
          title: 'Conversa de exemplo',
          messages: MOCK_MESSAGES,
          createdAt: Date.now() - 600_000,
        },
      ],
      activeChatId: MOCK_CHAT_ID,
      toggle: 'user',
      isSending: false,
      inputFocusTrigger: 0,

  // ── Chat CRUD ─────────────────────────────────────────────────────

  /**
   * Cria um novo chat vazio.
   * - NÃO define como activeChatId (o caller decide se quer abri-lo).
   * - Retorna o id gerado para que o caller possa chamar setActiveChat(id).
   */
  createChat: () => {
    const id = crypto.randomUUID()
    set((state) => ({
      chats: [
        {
          id,
          title: 'Nova conversa',
          messages: [],
          createdAt: Date.now(),
        },
        ...state.chats,
      ],
    }))
    return id
  },

  /**
   * Remove um chat pelo id.
   * Se for o chat ativo, seleciona o próximo da lista (ou null se vazia).
   */
  deleteChat: (id) => {
    set((state) => {
      const filtered = state.chats.filter((c) => c.id !== id)

      // Se deletou o chat ativo, seleciona o próximo da lista ou null
      let nextActiveId = state.activeChatId
      if (state.activeChatId === id) {
        // Ordena por createdAt decrescente (mesmo critério da sidebar)
        const sorted = [...filtered].sort((a, b) => b.createdAt - a.createdAt)
        nextActiveId = sorted.length > 0 ? sorted[0].id : null
      }

      return {
        chats: filtered,
        activeChatId: nextActiveId,
      }
    })
  },

  /**
   * Renomeia um chat (inline edit na sidebar).
   */
  renameChat: (id, title) => {
    set((state) => ({
      chats: state.chats.map((c) =>
        c.id === id ? { ...c, title } : c,
      ),
    }))
  },

  /**
   * Define qual chat está aberto na tela principal.
   * Passar null mostra a landing page.
   */
  setActiveChat: (id) => {
    set({ activeChatId: id })
  },

  // ── Messages ──────────────────────────────────────────────────────

  /**
   * Envia uma mensagem para um chat específico.
   *
   * - Cria Message com sender = toggle global
   * - Se for a 1ª mensagem do chat, atualiza o título com o texto truncado
   * - Se sender === 'bot', aplica delay de 300–600ms antes de inserir
   *   (simula digitação) — a ação é assíncrona e isSending = true durante o delay
   */
  sendMessage: async (chatId, text) => {
    const state = get()
    if (state.isSending) return

    const message: Message = {
      id: crypto.randomUUID(),
      sender: state.toggle,
      text,
      timestamp: Date.now(),
    }

    const isFirstMessage =
      (state.chats.find((c) => c.id === chatId)?.messages.length ?? -1) === 0

    if (state.toggle === 'user') {
      // Envio imediato
      set((s) => ({
        chats: s.chats.map((c) =>
          c.id === chatId
            ? {
                ...c,
                messages: [...c.messages, message],
                title: isFirstMessage ? truncateTitle(text) : c.title,
              }
            : c,
        ),
      }))
    } else {
      // Envio como Bot: delay → insere
      set({ isSending: true })

      await new Promise<void>((resolve) =>
        setTimeout(resolve, randomBotDelay()),
      )

      set((s) => ({
        isSending: false,
        chats: s.chats.map((c) =>
          c.id === chatId
            ? {
                ...c,
                messages: [...c.messages, message],
                title: isFirstMessage ? truncateTitle(text) : c.title,
              }
            : c,
        ),
      }))
    }
  },

  // ── Toggle ────────────────────────────────────────────────────────

  setToggle: (sender) => {
    set({ toggle: sender })
  },

  // ── Focus ─────────────────────────────────────────────────────────

  triggerInputFocus: () => {
    set((s) => ({ inputFocusTrigger: s.inputFocusTrigger + 1 }))
  },
    }),
    {
      name: 'offline-multichat',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        chats: state.chats,
        activeChatId: state.activeChatId,
        toggle: state.toggle,
      }),
    },
  ),
)
