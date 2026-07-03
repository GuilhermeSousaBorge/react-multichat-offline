import { useState, useRef, useCallback, useEffect } from 'react'
import type { Sender, Message } from './types/chat'
import ChatCard from './components/ChatCard'

// Mock messages para visualização durante o desenvolvimento (Fase 3)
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

/** Gera um delay aleatório entre 300–600ms para simular digitação do bot */
const randomBotDelay = (): number =>
  Math.floor(Math.random() * 301) + 300

const App = () => {
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES)
  const [inputValue, setInputValue] = useState('')
  const [toggle, setToggle] = useState<Sender>('user')
  const [isSending, setIsSending] = useState(false)
  const botTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Cleanup do timer ao desmontar
  useEffect(() => {
    return () => {
      if (botTimerRef.current !== null) {
        clearTimeout(botTimerRef.current)
      }
    }
  }, [])

  const handleSend = useCallback(() => {
    const trimmed = inputValue.trim()
    if (trimmed === '' || isSending) return

    const sender = toggle

    const newMessage: Message = {
      id: crypto.randomUUID(),
      sender,
      text: trimmed,
      timestamp: Date.now(),
    }

    if (sender === 'user') {
      // Envio imediato como User
      setMessages((prev) => [...prev, newMessage])
      setInputValue('')
    } else {
      // Envio como Bot: ativa typing indicator, delay, depois insere mensagem
      setIsSending(true)

      botTimerRef.current = setTimeout(() => {
        setMessages((prev) => [...prev, newMessage])
        setInputValue('')
        setIsSending(false)
        botTimerRef.current = null
      }, randomBotDelay())
    }
  }, [inputValue, isSending, toggle])

  return (
    <div className="min-h-screen bg-stone-200 flex flex-col">
      {/* Header com nome do projeto */}
      <header className="bg-white shadow-sm py-3 px-4">
        <h1 className="text-lg font-semibold text-gray-800 text-center">
          Offline Chat
        </h1>
      </header>

      {/* Área centralizada (horizontal + vertical) */}
      <div className="flex-1 flex items-center justify-center p-4">
        <ChatCard
          messages={messages}
          onSend={handleSend}
          toggle={toggle}
          onToggle={setToggle}
          isSending={isSending}
          inputValue={inputValue}
          onInputChange={setInputValue}
        />
      </div>
    </div>
  )
}

export default App
