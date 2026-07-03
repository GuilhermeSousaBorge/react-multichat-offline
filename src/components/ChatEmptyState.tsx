import { MessageCircle } from 'lucide-react'

const ChatEmptyState = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400">
      <MessageCircle className="h-12 w-12 stroke-[1.25]" />
      <p className="text-sm text-center max-w-xs">
        Nenhuma mensagem ainda. Digite algo para começar.
      </p>
    </div>
  )
}

export default ChatEmptyState
