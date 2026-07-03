import { MessagesSquare, MessageSquare } from 'lucide-react'

type ChatLandingProps = {
  /** true = "nenhum chat existe", false = "existem chats mas nenhum ativo" */
  isEmpty: boolean
}

const ChatLanding = ({ isEmpty }: ChatLandingProps) => {
  const Icon = isEmpty ? MessagesSquare : MessageSquare

  return (
    <div className="flex flex-col items-center justify-center gap-3 text-gray-400 h-full">
      <Icon className="h-16 w-16 stroke-[1.25]" />

      <p className="text-sm text-center max-w-xs">
        {isEmpty
          ? 'Crie sua primeira conversa'
          : 'Selecione uma conversa ou crie uma nova'}
      </p>
    </div>
  )
}

export default ChatLanding
