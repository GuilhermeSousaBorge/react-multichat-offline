import { useRef, useEffect } from 'react'
import type { Message } from '../types/chat'
import ChatMessage from './ChatMessage'
import ChatEmptyState from './ChatEmptyState'

type ChatHistoryProps = {
  messages: Message[]
  isSending: boolean
}

const ChatHistory = ({ messages, isSending }: ChatHistoryProps) => {
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when messages change or typing indicator appears/disappears
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isSending])

  return (
    <div className="flex-1 overflow-y-auto p-4">
      {messages.length === 0 && !isSending ? (
        <ChatEmptyState />
      ) : (
        <div className="flex flex-col gap-4" role="log" aria-live="polite" aria-label="Histórico de mensagens">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}

          {/* Indicador de digitação com 3 pontos animados */}
          {isSending && (
            <div className="flex gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-600">
                <span className="flex items-end gap-[2px] pb-0.5 text-gray-400">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </span>
              </div>
              <div
                className="rounded-2xl rounded-tl-md bg-gray-100 px-3.5 py-2.5 text-sm text-gray-500"
                aria-label="Bot está digitando"
              >
                Digitando…
              </div>
            </div>
          )}

          {/* Invisible anchor for auto-scroll */}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  )
}

export default ChatHistory
