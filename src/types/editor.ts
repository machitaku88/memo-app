export interface Line {
  id: string
  text: string
  order: number
}

export type EditorMode = 'normal' | 'swipe'

export type UndoAction =
  | { type: 'restore_line'; line: Line; atIndex: number }
  | { type: 'delete_line'; lineId: string }
  | { type: 'update_text'; lineId: string; previousText: string }
  | { type: 'move_line'; fromIndex: number; toIndex: number }
