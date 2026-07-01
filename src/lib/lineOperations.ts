import { nanoid } from 'nanoid'
import type { Line } from '@/types/editor'

export function createLine(text = '', order = 0): Line {
  return { id: nanoid(), text, order }
}

export function addLineAfter(
  lines: Line[],
  afterId: string,
  text = ''
): { newLines: Line[]; newLine: Line } {
  const index = lines.findIndex((l) => l.id === afterId)
  const afterOrder = index >= 0 ? lines[index].order : 0
  const nextOrder = index + 1 < lines.length ? lines[index + 1].order : afterOrder + 1
  const newOrder = (afterOrder + nextOrder) / 2

  const newLine = createLine(text, newOrder)
  const newLines = [...lines]
  newLines.splice(index + 1, 0, newLine)
  return { newLines, newLine }
}

export function deleteLineById(
  lines: Line[],
  lineId: string
): { newLines: Line[]; deletedLine: Line; deletedIndex: number } {
  const index = lines.findIndex((l) => l.id === lineId)
  if (index === -1) throw new Error(`Line ${lineId} not found`)
  const deletedLine = lines[index]
  const newLines = lines.filter((l) => l.id !== lineId)
  return { newLines, deletedLine, deletedIndex: index }
}

export function updateLineText(lines: Line[], lineId: string, text: string): Line[] {
  return lines.map((l) => (l.id === lineId ? { ...l, text } : l))
}

export function moveLine(lines: Line[], fromIndex: number, toIndex: number): Line[] {
  const newLines = [...lines]
  const [moved] = newLines.splice(fromIndex, 1)
  newLines.splice(toIndex, 0, moved)
  return recomputeOrder(newLines)
}

export function recomputeOrder(lines: Line[]): Line[] {
  return lines.map((l, i) => ({ ...l, order: i }))
}

export function createInitialLines(): Line[] {
  return [createLine('', 0)]
}
