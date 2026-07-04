import { useState } from 'react'
import { Menu } from 'lucide-react'
import { useChatStore } from './stores/chatStore'
import ChatCard from './components/ChatCard'
import ChatLanding from './components/ChatLanding'
import ChatLayout from './components/ChatLayout'
import ToggleSwitch from './components/ToggleSwitch'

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

        {/* Espaçador — empurra toggle para a direita */}
        <div className="flex-1" />

        {/* Toggle global User/Bot */}
        <ToggleSwitch value={toggle} onChange={setToggle} />

        {/* Badge "Modo Bot" */}
        {toggle === 'bot' && (
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-700">
            Modo Bot
          </span>
        )}
      </header>

      {/* Layout: Sidebar + Chat */}
      <ChatLayout
        sidebarOpen={sidebarOpen}
        onCloseSidebar={() => setSidebarOpen(false)}
      >
        <div className="flex-1 flex flex-col items-center p-4">
          {activeChatId === null || !activeChat ? (
            <ChatLanding isEmpty={chats.length === 0} />
          ) : (
            <div key={activeChatId} className="animate-fade-in flex flex-1 flex-col items-center w-full">
              <ChatCard
                messages={activeChat.messages}
                onSend={handleSend}
                isSending={isSending}
                inputValue={inputValue}
                onInputChange={setInputValue}
              />
            </div>
          )}
        </div>
      </ChatLayout>
    </div>
  )
}

export default App
