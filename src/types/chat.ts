export type Sender = 'user' | 'bot'

export type Message = {
  id: string
  sender: Sender
  text: string
  timestamp: number
}

export type Chat = {
  id: string
  title: string
  messages: Message[]
  createdAt: number
}
