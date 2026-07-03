import { useState } from 'react'
import { Menu } from 'lucide-react'
import { useChatStore } from './stores/chatStore'
import ChatCard from './components/ChatCard'
import ChatLayout from './components/ChatLayout'

const App = () => {
  // ── Store (selectors individuais para evitar re-renders) ──────────
  const chats = useChatStore((s) => s.chats)
  const activeChatId = useChatStore((s) => s.activeChatId)
  const toggle = useChatStore((s) => s.toggle)
  const isSending = useChatStore((s) => s.isSending)
  const sendMessage = useChatStore((s) => s.sendMessage)
  const setToggle = useChatStore((s) => s.setToggle)

  // ── Estado local de UI ────────────────────────────────────────────
  const [inputValue, setInputValue] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // ── Chat ativo ─────────────────────────────────────────────────────
  const activeChat = chats.find((c) => c.id === activeChatId)

  // ── Handlers ───────────────────────────────────────────────────────
  const handleSend = () => {
    const trimmed = inputValue.trim()
    if (trimmed === '' || activeChatId === null) return
    sendMessage(activeChatId, trimmed)
    setInputValue('')
  }

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <div className="h-screen bg-stone-200 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm py-3 px-4 flex items-center gap-3 shrink-0">
        {/* Hamburger — mobile apenas */}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="md:hidden rounded p-1 text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label="Abrir menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h1 className="text-lg font-semibold text-gray-800">Offline Chat</h1>
      </header>

      {/* Layout: Sidebar + Chat */}
      <ChatLayout
        sidebarOpen={sidebarOpen}
        onCloseSidebar={() => setSidebarOpen(false)}
      >
        <div className="flex-1 flex items-center justify-center p-4">
          {activeChatId === null || !activeChat ? (
            // Landing state (placeholder — T7 criará ChatLanding.tsx)
            <div className="flex flex-col items-center justify-center gap-3 text-gray-400">
              <p className="text-sm">
                {chats.length === 0
                  ? 'Crie sua primeira conversa'
                  : 'Selecione uma conversa ou crie uma nova'}
              </p>
            </div>
          ) : (
            <ChatCard
              messages={activeChat.messages}
              onSend={handleSend}
              toggle={toggle}
              onToggle={setToggle}
              isSending={isSending}
              inputValue={inputValue}
              onInputChange={setInputValue}
            />
          )}
        </div>
      </ChatLayout>
    </div>
  )
}

export default App
