import { useEffect, useState, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useChatStore } from '../stores/chatStore'
import Sidebar from './Sidebar'

type ChatLayoutProps = {
  sidebarOpen: boolean
  onCloseSidebar: () => void
  children: ReactNode
}

type DrawerPhase = 'hidden' | 'open' | 'closing'

const ChatLayout = ({ sidebarOpen, onCloseSidebar, children }: ChatLayoutProps) => {
  const activeChatId = useChatStore((s) => s.activeChatId)

  // Máquina de estados para animação enter/exit do drawer mobile
  const [phase, setPhase] = useState<DrawerPhase>('hidden')
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // Sincroniza prop sidebarOpen → máquina de fases
  useEffect(() => {
    if (sidebarOpen) {
      clearTimeout(closeTimeoutRef.current)
      setPhase('open')
    } else if (phase === 'open') {
      // Inicia animação de saída
      setPhase('closing')
      closeTimeoutRef.current = setTimeout(() => setPhase('hidden'), 200)
    }
    return () => clearTimeout(closeTimeoutRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sidebarOpen])

  // Fecha sidebar mobile ao selecionar um chat
  useEffect(() => {
    onCloseSidebar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChatId])

  const isDrawerVisible = phase === 'open' || phase === 'closing'

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* ── Desktop: sidebar sempre visível ────────────────────────── */}
      <div className="hidden md:block h-full shrink-0">
        <Sidebar />
      </div>

      {/* ── Mobile: overlay/drawer ─────────────────────────────────── */}
      {isDrawerVisible && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop escuro */}
          <div
            className={`absolute inset-0 bg-black/50 ${
              phase === 'open' ? 'animate-fade-in-fast' : 'animate-fade-out-fast'
            }`}
            onClick={onCloseSidebar}
            aria-hidden="true"
          />

          {/* Painel da sidebar */}
          <div
            className={`absolute inset-y-0 left-0 w-72 bg-white shadow-xl ${
              phase === 'open' ? 'animate-slide-in-left' : 'animate-slide-out-left'
            }`}
          >
            {/* Botão fechar (X) */}
            <button
              type="button"
              onClick={onCloseSidebar}
              className="absolute top-3 right-3 z-10 rounded p-1 text-gray-400
                         hover:bg-gray-100 hover:text-gray-600 transition-colors"
              aria-label="Fechar sidebar"
            >
              <X className="h-5 w-5" />
            </button>

            <Sidebar />
          </div>
        </div>
      )}

      {/* ── Área de conteúdo principal ─────────────────────────────── */}
      <main className="flex-1 min-w-0 flex flex-col">{children}</main>
    </div>
  )
}

export default ChatLayout
