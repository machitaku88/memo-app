import { getDay, isValid, parse } from 'date-fns'

const DAY_NAMES: Record<string, string[]> = {
  ja: ['日', '月', '火', '水', '木', '金', '土'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  zh: ['日', '一', '二', '三', '四', '五', '六'],
  ko: ['일', '월', '화', '수', '목', '금', '토'],
  es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
  fr: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
  pt: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
}

// Match M/DD or MM/DD not already followed by a parenthesized day name
const DATE_PATTERN = /(\d{1,2})\/(\d{1,2})(?![（(])/

export interface DateSuggestion {
  original: string
  replacement: string
  startIndex: number
  endIndex: number
}

export function detectDateSuggestion(
  text: string,
  locale = 'ja',
  year?: number
): DateSuggestion | null {
  const match = DATE_PATTERN.exec(text)
  if (!match) return null

  const month = parseInt(match[1], 10)
  const day = parseInt(match[2], 10)
  if (month < 1 || month > 12 || day < 1 || day > 31) return null

  const currentYear = year ?? new Date().getFullYear()
  const dateStr = `${currentYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const parsed = parse(dateStr, 'yyyy-MM-dd', new Date())
  if (!isValid(parsed)) return null

  const dayOfWeek = getDay(parsed)
  const dayNames = DAY_NAMES[locale] ?? DAY_NAMES['ja']
  const dayName = dayNames[dayOfWeek]

  const original = match[0]
  const bracket = locale === 'ja' ? `（${dayName}）` : `(${dayName})`
  const replacement = `${original}${bracket}`

  return {
    original,
    replacement,
    startIndex: match.index,
    endIndex: match.index + original.length,
  }
}

export function applyDateSuggestion(text: string, suggestion: DateSuggestion): string {
  return (
    text.slice(0, suggestion.startIndex) +
    suggestion.replacement +
    text.slice(suggestion.endIndex)
  )
}
