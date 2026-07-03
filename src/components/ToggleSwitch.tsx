import { User, Bot } from 'lucide-react'
import type { Sender } from '../types/chat'

type ToggleSwitchProps = {
  value: Sender
  onChange: (v: Sender) => void
}

const ToggleSwitch = ({ value, onChange }: ToggleSwitchProps) => {
  const isBot = value === 'bot'

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onChange(value === 'user' ? 'bot' : 'user')
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      onChange('user')
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      onChange('bot')
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span
        className={`text-xs font-medium ${!isBot ? 'text-blue-600' : 'text-gray-400'}`}
      >
        User
      </span>

      <button
        role="switch"
        aria-checked={isBot}
        aria-label="Alternar entre User e Bot"
        type="button"
        onClick={() => onChange(value === 'user' ? 'bot' : 'user')}
        onKeyDown={handleKeyDown}
        className={`
          relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center
          rounded-full border-2 border-transparent transition-colors
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
          ${isBot ? 'bg-purple-500' : 'bg-blue-500'}
        `}
      >
        <span
          className={`
            pointer-events-none absolute flex h-6 w-6 transform items-center
            justify-center rounded-full bg-white shadow transition-transform
            ${isBot ? 'translate-x-7' : 'translate-x-0'}
          `}
        >
          {isBot ? (
            <Bot className="h-3.5 w-3.5 text-purple-500" />
          ) : (
            <User className="h-3.5 w-3.5 text-blue-500" />
          )}
        </span>
      </button>

      <span
        className={`text-xs font-medium ${isBot ? 'text-purple-600' : 'text-gray-400'}`}
      >
        Bot
      </span>
    </div>
  )
}

export default ToggleSwitch
