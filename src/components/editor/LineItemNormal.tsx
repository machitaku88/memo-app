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
  const inputRef = useRef<HTMLInputElement>(null)
  const [dateSuggestion, setDateSuggestion] = useState<DateSuggestion | null>(null)

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus()
      // Move cursor to end
      const len = inputRef.current.value.length
      inputRef.current.setSelectionRange(len, len)
    }
  }, [autoFocus])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const text = e.target.value
      onTextChange(line.id, text)

      // Check for date patterns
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
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      // Accept suggestion with Tab
      if (e.key === 'Tab' && dateSuggestion) {
        e.preventDefault()
        acceptDateSuggestion()
        return
      }

      if (e.key === 'Enter') {
        e.preventDefault()
        // Apply any pending suggestion first
        if (dateSuggestion) {
          acceptDateSuggestion()
        }
        onEnter(line.id)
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
    <div className="group relative flex items-center px-3">
      <input
        ref={inputRef}
        type="text"
        value={line.text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={onFocus}
        onBlur={() => setDateSuggestion(null)}
        placeholder={t('editor.line_placeholder')}
        className="w-full bg-transparent py-0 text-sm leading-tight outline-none placeholder:text-muted-foreground/50"
      />

      {/* Date suggestion popup */}
      {dateSuggestion && (
        <div className="absolute bottom-full left-3 z-10 mb-1 rounded-md border bg-popover px-3 py-1.5 text-sm shadow-md">
          <button
            onMouseDown={(e) => {
              e.preventDefault() // Prevent blur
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
