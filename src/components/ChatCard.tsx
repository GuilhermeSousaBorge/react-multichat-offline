import type { Message, Sender } from '../types/chat'
import ChatHistory from './ChatHistory'
import ChatInput from './ChatInput'

type ChatCardProps = {
  messages: Message[]
  onSend: () => void
  toggle: Sender
  onToggle: (v: Sender) => void
  isSending: boolean
  inputValue: string
  onInputChange: (value: string) => void
}

const ChatCard = ({
  messages,
  onSend,
  toggle,
  onToggle,
  isSending,
  inputValue,
  onInputChange,
}: ChatCardProps) => {
  return (
    <div className="flex w-full max-w-2xl h-[min(600px,80vh)] flex-col rounded-xl bg-white shadow-lg">
      {/* Histórico — ocupa o espaço disponível, scroll interno */}
      <ChatHistory messages={messages} isSending={isSending} />

      {/* Input fixo na base */}
      <div className="border-t border-gray-200 p-4">
        <ChatInput
          value={inputValue}
          onChange={onInputChange}
          onSend={onSend}
          toggle={toggle}
          onToggle={onToggle}
          disabled={isSending}
        />
      </div>
    </div>
  )
}

export default ChatCard
