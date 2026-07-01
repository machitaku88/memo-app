import { useRef, useEffect, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { detectDateSuggestion, applyDateSuggestion, type DateSuggestion } from '@/lib/dateAssist'
import type { Line } from '@/types/editor'

interface LineItemNormalProps {
  line: Line
  autoFocus?: boolean
  onTextChange: (lineId: string, text: string) => void
  onEnter: (lineId: string) => void
  onBackspaceEmpty: (lineId: string) => void
  onFocus: () => void
}

export function LineItemNormal({
  line,
  autoFocus,
  onTextChange,
  onEnter,
  onBackspaceEmpty,
  onFocus,
}: LineItemNormalProps) {
  const { t, i18n } = useTranslation()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [dateSuggestion, setDateSuggestion] = useState<DateSuggestion | null>(null)

  // Auto-resize textarea to fit content
  const autoResize = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = '0'
    el.style.height = `${el.scrollHeight}px`
  }, [])

  useEffect(() => {
    autoResize()
  }, [line.text, autoResize])

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus()
      const len = textareaRef.current.value.length
      textareaRef.current.setSelectionRange(len, len)
    }
  }, [autoFocus])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const text = e.target.value
      onTextChange(line.id, text)

      const suggestion = detectDateSuggestion(text, i18n.language)
      setDateSuggestion(suggestion)
    },
    [line.id, onTextChange, i18n.language]
  )

  const acceptDateSuggestion = useCallback(() => {
    if (!dateSuggestion) return
    const newText = applyDateSuggestion(line.text, dateSuggestion)
    onTextChange(line.id, newText)
    setDateSuggestion(null)
  }, [dateSuggestion, line.id, line.text, onTextChange])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      // 日本語入力(IME)の変換中は Enter/Backspace 等を横取りしない（変換確定が新規行になる不具合を防止）
      if (e.nativeEvent.isComposing) return

      if (e.key === 'Tab' && dateSuggestion) {
        e.preventDefault()
        acceptDateSuggestion()
        return
      }

      if (e.key === 'Enter') {
        e.preventDefault()
        if (dateSuggestion) {
          acceptDateSuggestion()
        }
        onEnter(line.id)
        return
      } else if (e.key === 'Backspace' && line.text === '') {
        e.preventDefault()
        onBackspaceEmpty(line.id)
      } else if (e.key === 'Escape') {
        setDateSuggestion(null)
      }
    },
    [line.id, line.text, onEnter, onBackspaceEmpty, dateSuggestion, acceptDateSuggestion]
  )

  return (
    <div className="group relative flex items-start px-3">
      <textarea
        ref={textareaRef}
        value={line.text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={onFocus}
        onBlur={() => setDateSuggestion(null)}
        placeholder="ここに入力…（Enterで次の行）"
        rows={1}
        className="w-full resize-none overflow-hidden bg-transparent py-1 text-sm leading-snug outline-none min-h-[1.75rem] placeholder:text-muted-foreground/50"
      />

      {dateSuggestion && (
        <div className="absolute bottom-full left-3 z-10 mb-1 rounded-md border bg-popover px-3 py-1.5 text-sm shadow-md">
          <button
            onMouseDown={(e) => {
              e.preventDefault()
              acceptDateSuggestion()
            }}
            className="flex items-center gap-2 text-popover-foreground"
          >
            <span className="font-medium">{dateSuggestion.replacement}</span>
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">Tab</kbd>
          </button>
        </div>
      )}
    </div>
  )
}
