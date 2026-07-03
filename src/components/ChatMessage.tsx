import { User, Bot } from 'lucide-react'
import type { Message } from '../types/chat'

type ChatMessageProps = {
  message: Message
}

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = message.sender === 'user'

  return (
    <div
      className={`flex gap-2.5 animate-fade-in ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div
        className={`
          flex h-8 w-8 shrink-0 items-center justify-center rounded-full
          ${isUser ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-600'}
        `}
        aria-label={isUser ? 'Usuário' : 'Bot'}
      >
        {isUser ? (
          <User className="h-4 w-4" />
        ) : (
          <Bot className="h-4 w-4" />
        )}
      </div>

      {/* Bubble + timestamp */}
      <div className={`flex flex-col max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`
            rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed
            ${isUser
              ? 'bg-blue-500 text-white rounded-tr-md'
              : 'bg-gray-100 text-gray-900 rounded-tl-md'
            }
          `}
        >
          {message.text}
        </div>
        <span className="mt-1 text-[11px] text-gray-400">
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  )
}

export default ChatMessage
