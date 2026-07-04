import { useRef, useEffect, useCallback } from 'react'
import { Send } from 'lucide-react'
import { useChatStore } from '../stores/chatStore'

type ChatInputProps = {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  disabled: boolean
}

const MIN_ROWS = 1
const MAX_ROWS = 4

const ChatInput = ({
  value,
  onChange,
  onSend,
  disabled,
}: ChatInputProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const inputFocusTrigger = useChatStore((s) => s.inputFocusTrigger)
  const isEmpty = value.trim() === ''

  // Auto-foco quando trigger é incrementado (ex: ao criar novo chat)
  useEffect(() => {
    textareaRef.current?.focus()
  }, [inputFocusTrigger])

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
        className="
          flex-1 resize-none rounded-lg border border-gray-300 bg-white px-3 py-2
          text-sm text-gray-900 placeholder-gray-400
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0
          disabled:cursor-not-allowed disabled:opacity-50
        "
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
            : 'bg-blue-500 text-white hover:bg-blue-600 focus-visible:ring-blue-500'
          }
        `}
      >
        <Send className="h-4 w-4" />
      </button>
    </div>
  )
}

export default ChatInput
