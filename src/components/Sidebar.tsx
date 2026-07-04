import { useState, useRef, useEffect } from 'react'
import { Plus, Trash2, Pencil, MessageSquare } from 'lucide-react'
import { useChatStore } from '../stores/chatStore'

// ── Helpers ───────────────────────────────────────────────────────────

/** Formata timestamp como tempo relativo em pt-BR */
const relativeTime = (timestamp: number): string => {
  const diff = Date.now() - timestamp
  const seconds = Math.floor(diff / 1000)

  if (seconds < 60) return 'agora'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `há ${minutes} min`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `há ${hours}h`

  const days = Math.floor(hours / 24)
  if (days < 30) return `há ${days} ${days === 1 ? 'dia' : 'dias'}`

  const months = Math.floor(days / 30)
  return `há ${months} ${months === 1 ? 'mês' : 'meses'}`
}

/** Trunca texto para ~30 caracteres */
const truncate = (text: string, max = 30): string =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text

// ── Component ─────────────────────────────────────────────────────────

const Sidebar = () => {
  const chats = useChatStore((s) => s.chats)
  const activeChatId = useChatStore((s) => s.activeChatId)
  const createChat = useChatStore((s) => s.createChat)
  const setActiveChat = useChatStore((s) => s.setActiveChat)
  const deleteChat = useChatStore((s) => s.deleteChat)
  const renameChat = useChatStore((s) => s.renameChat)
  const triggerInputFocus = useChatStore((s) => s.triggerInputFocus)

  // UI efêmero: qual chat está em modo rename / confirmação de delete
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const renameInputRef = useRef<HTMLInputElement>(null)

  // Auto-focus + select no input de rename
  useEffect(() => {
    if (renamingId !== null && renameInputRef.current) {
      renameInputRef.current.focus()
      renameInputRef.current.select()
    }
  }, [renamingId])

  // Ordenar chats: mais recente primeiro
  const sortedChats = [...chats].sort((a, b) => b.createdAt - a.createdAt)

  // ── Ações ─────────────────────────────────────────────────────────

  const handleNewChat = () => {
    const id = createChat()
    setActiveChat(id)
    // Dispara auto-foco do textarea após montagem do ChatInput
    setTimeout(() => triggerInputFocus(), 0)
  }

  const handleStartRename = (id: string, currentTitle: string) => {
    setRenamingId(id)
    setRenameValue(currentTitle)
    setConfirmDeleteId(null) // fecha confirmação de delete se aberta
  }

  const handleConfirmRename = (id: string) => {
    const trimmed = renameValue.trim()
    if (trimmed !== '') {
      renameChat(id, trimmed)
    }
    setRenamingId(null)
  }

  const handleCancelRename = () => {
    setRenamingId(null)
  }

  const handleStartDelete = (id: string) => {
    setConfirmDeleteId(id)
    setRenamingId(null) // fecha rename se aberto
  }

  const handleConfirmDelete = (id: string) => {
    deleteChat(id)
    setConfirmDeleteId(null)
  }

  const handleCancelDelete = () => {
    setConfirmDeleteId(null)
  }

  // ── Render ────────────────────────────────────────────────────────

  return (
    <aside className="flex h-full w-72 flex-col bg-white border-r border-gray-200">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100">
        <MessageSquare className="h-5 w-5 text-blue-500" />
        <span className="font-semibold text-gray-800">Offline Chat</span>
      </div>

      {/* Botão Novo Chat */}
      <div className="px-3 py-2">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium
                     text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Novo chat
        </button>
      </div>

      {/* Lista de chats */}
      <nav className="flex-1 overflow-y-auto" aria-label="Lista de conversas">
        {sortedChats.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-gray-400">
            Nenhuma conversa ainda
          </p>
        ) : (
          <ul className="flex flex-col">
            {sortedChats.map((chat) => {
              const isActive = chat.id === activeChatId
              const isRenaming = renamingId === chat.id
              const isConfirmingDelete = confirmDeleteId === chat.id

              return (
                <li key={chat.id}>
                  <div
                    className={`
                      group relative flex items-center cursor-pointer
                      transition-colors
                      ${isActive
                        ? 'bg-blue-50 border-l-4 border-l-blue-500'
                        : 'border-l-4 border-l-transparent hover:bg-gray-50'
                      }
                    `}
                    onClick={() => {
                      if (!isRenaming && !isConfirmingDelete) {
                        setActiveChat(chat.id)
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-selected={isActive}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !isRenaming && !isConfirmingDelete) {
                        setActiveChat(chat.id)
                      } else if (e.key === 'ArrowDown') {
                        e.preventDefault()
                        const next = (e.currentTarget as HTMLElement).nextElementSibling?.querySelector('[role="button"]') as HTMLElement | null
                        next?.focus()
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault()
                        const prev = (e.currentTarget as HTMLElement).previousElementSibling?.querySelector('[role="button"]') as HTMLElement | null
                        prev?.focus()
                      }
                    }}
                  >
                    {/* Conteúdo do item */}
                    <div className="flex-1 min-w-0 px-3 py-2.5 pl-2">
                      {isRenaming ? (
                        // ── Modo inline edit ──────────────────
                        <input
                          ref={renameInputRef}
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.stopPropagation()
                              handleConfirmRename(chat.id)
                            } else if (e.key === 'Escape') {
                              e.stopPropagation()
                              handleCancelRename()
                            }
                          }}
                          onBlur={() => handleConfirmRename(chat.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full rounded border border-blue-300 bg-white px-1.5 py-0.5
                                     text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500"
                          aria-label="Renomear conversa"
                        />
                      ) : (
                        <>
                          {/* Título */}
                          <p
                            className={`text-sm truncate ${
                              isActive
                                ? 'font-semibold text-gray-900'
                                : 'font-normal text-gray-700'
                            }`}
                            title={chat.title}
                          >
                            {truncate(chat.title)}
                          </p>

                          {/* Timestamp relativo */}
                          <p className="mt-0.5 text-xs text-gray-400">
                            {relativeTime(chat.createdAt)}
                          </p>
                        </>
                      )}
                    </div>

                    {/* Ações (visíveis no hover) */}
                    {!isRenaming && (
                      <div
                        className="flex items-center gap-0.5 pr-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isConfirmingDelete ? (
                          // ── Confirmação de delete ──────────
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-red-600 whitespace-nowrap">
                              Apagar?
                            </span>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(chat.id)}
                              className="rounded px-1.5 py-0.5 text-xs font-medium bg-red-500 text-white
                                         hover:bg-red-600 transition-colors"
                              aria-label="Confirmar exclusão"
                            >
                              Sim
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelDelete}
                              className="rounded px-1.5 py-0.5 text-xs font-medium text-gray-500
                                         hover:bg-gray-200 transition-colors"
                              aria-label="Cancelar exclusão"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <>
                            {/* Botão Renomear */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleStartRename(chat.id, chat.title)
                              }}
                              className="rounded p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200
                                         transition-colors"
                              aria-label="Renomear conversa"
                              title="Renomear"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>

                            {/* Botão Deletar */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleStartDelete(chat.id)
                              }}
                              className="rounded p-1 text-gray-400 hover:text-red-500 hover:bg-red-50
                                         transition-colors"
                              aria-label="Excluir conversa"
                              title="Excluir"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </nav>
    </aside>
  )
}

export default Sidebar
