import { useRef, useEffect, useCallback } from 'react'
import { Send } from 'lucide-react'
import type { Sender } from '../types/chat'
import ToggleSwitch from './ToggleSwitch'

type ChatInputProps = {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  toggle: Sender
  onToggle: (v: Sender) => void
  disabled: boolean
}

const MIN_ROWS = 1
const MAX_ROWS = 4

const ChatInput = ({
  value,
  onChange,
  onSend,
  toggle,
  onToggle,
  disabled,
}: ChatInputProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const isBot = toggle === 'bot'
  const isEmpty = value.trim() === ''

  const resizeTextarea = useCallback(() => {
    const textarea = textareaRef.current
    if (!textarea) return

    // Reset rows to minimum so we can measure the real scroll height
    textarea.rows = MIN_ROWS

    const lineHeight = parseFloat(getComputedStyle(textarea).lineHeight) || 20
    const paddingTop = parseFloat(getComputedStyle(textarea).paddingTop) || 0
    const paddingBottom = parseFloat(getComputedStyle(textarea).paddingBottom) || 0
    const minHeight = lineHeight * MIN_ROWS + paddingTop + paddingBottom
    const maxHeight = lineHeight * MAX_ROWS + paddingTop + paddingBottom

    textarea.style.height = 'auto'
    const scrollHeight = textarea.scrollHeight

    const targetHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight)
    textarea.style.height = `${targetHeight}px`

    // Calculate rows based on newline count, clamped to MIN/MAX
    const newlineRows = (value.match(/\n/g) || []).length + 1
    // Use newline count as minimum rows, but cap at MAX_ROWS
    const clampedRows = Math.min(Math.max(newlineRows, MIN_ROWS), MAX_ROWS)
    textarea.rows = clampedRows
  }, [value])

  useEffect(() => {
    resizeTextarea()
  }, [value, resizeTextarea])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!isEmpty && !disabled) {
        onSend()
      }
    }
  }

  const handleSendClick = () => {
    if (!isEmpty && !disabled) {
      onSend()
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Toggle + mode label */}
      <div className="flex items-center justify-between px-0.5">
        <ToggleSwitch value={toggle} onChange={onToggle} />
        {isBot && (
          <span className="text-xs font-medium text-purple-600">
            Enviando como Bot
          </span>
        )}
      </div>

      {/* Input row */}
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={MIN_ROWS}
          aria-label="Digite sua mensagem"
          placeholder="Digite sua mensagem…"
          className={`
            flex-1 resize-none rounded-lg border bg-white px-3 py-2
            text-sm text-gray-900 placeholder-gray-400
            focus:outline-none focus:ring-2 focus:ring-offset-0
            disabled:cursor-not-allowed disabled:opacity-50
            ${isBot ? 'ring-2 ring-purple-500 border-purple-300' : 'border-gray-300 focus:ring-blue-500'}
          `}
        />

        <button
          type="button"
          onClick={handleSendClick}
          disabled={isEmpty || disabled}
          aria-label="Enviar mensagem"
          aria-disabled={isEmpty || disabled}
          className={`
            flex h-9 w-9 shrink-0 items-center justify-center rounded-lg
            transition-colors focus:outline-none focus-visible:ring-2
            focus-visible:ring-offset-1
            ${isEmpty || disabled
              ? 'cursor-not-allowed bg-gray-200 text-gray-400 opacity-50'
              : isBot
                ? 'bg-purple-500 text-white hover:bg-purple-600 focus-visible:ring-purple-500'
                : 'bg-blue-500 text-white hover:bg-blue-600 focus-visible:ring-blue-500'
            }
          `}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export default ChatInput
