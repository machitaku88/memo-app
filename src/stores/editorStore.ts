import { create } from 'zustand'
import type { Line, EditorMode, UndoAction } from '@/types/editor'
import * as lineOps from '@/lib/lineOperations'

interface EditorState {
  // Document
  documentId: string | null
  lines: Line[]
  mode: EditorMode

  // Undo (single-level)
  undoAction: UndoAction | null

  // Rollback
  editStartSnapshot: Line[] | null
  hasEditStartSnapshot: boolean

  // Lock
  lockHolder: { userId: string; displayName: string } | null
  isLockedByMe: boolean

  // Dirty tracking
  isDirty: boolean

  // Actions
  setDocument: (id: string, lines: Line[]) => void
  clearDocument: () => void
  setMode: (mode: EditorMode) => void
  addLine: (afterLineId: string, text?: string) => Line
  updateLineText: (lineId: string, text: string) => void
  deleteLine: (lineId: string) => void
  moveLine: (fromIndex: number, toIndex: number) => void
  undo: () => void
  captureEditStartSnapshot: () => void
  restoreFromSnapshot: () => void
  setLockHolder: (holder: { userId: string; displayName: string } | null) => void
  setIsLockedByMe: (v: boolean) => void
  markClean: () => void
}

export const useEditorStore = create<EditorState>((set, get) => ({
  documentId: null,
  lines: [],
  mode: 'normal',
  undoAction: null,
  editStartSnapshot: null,
  hasEditStartSnapshot: false,
  lockHolder: null,
  isLockedByMe: false,
  isDirty: false,

  setDocument: (id, lines) => set({
    documentId: id,
    lines,
    undoAction: null,
    editStartSnapshot: null,
    hasEditStartSnapshot: false,
    isDirty: false,
    mode: 'normal',
  }),

  clearDocument: () => set({
    documentId: null,
    lines: [],
    undoAction: null,
    editStartSnapshot: null,
    hasEditStartSnapshot: false,
    isDirty: false,
    mode: 'normal',
  }),

  setMode: (mode) => set({ mode }),

  addLine: (afterLineId, text = '') => {
    const { newLines, newLine } = lineOps.addLineAfter(get().lines, afterLineId, text)
    set({
      lines: newLines,
      undoAction: { type: 'delete_line', lineId: newLine.id },
      isDirty: true,
    })
    return newLine
  },

  updateLineText: (lineId, text) => {
    const current = get().lines.find((l) => l.id === lineId)
    if (!current || current.text === text) return
    set({
      lines: lineOps.updateLineText(get().lines, lineId, text),
      undoAction: { type: 'update_text', lineId, previousText: current.text },
      isDirty: true,
    })
  },

  deleteLine: (lineId) => {
    const lines = get().lines
    if (lines.length <= 1) return // Keep at least one line
    const { newLines, deletedLine, deletedIndex } = lineOps.deleteLineById(lines, lineId)
    set({
      lines: newLines,
      undoAction: { type: 'restore_line', line: deletedLine, atIndex: deletedIndex },
      isDirty: true,
    })
  },

  moveLine: (fromIndex, toIndex) => {
    set({
      lines: lineOps.moveLine(get().lines, fromIndex, toIndex),
      undoAction: { type: 'move_line', fromIndex: toIndex, toIndex: fromIndex },
      isDirty: true,
    })
  },

  undo: () => {
    const action = get().undoAction
    if (!action) return

    switch (action.type) {
      case 'restore_line': {
        const newLines = [...get().lines]
        newLines.splice(action.atIndex, 0, action.line)
        set({ lines: newLines, undoAction: null, isDirty: true })
        break
      }
      case 'delete_line': {
        const filtered = get().lines.filter((l) => l.id !== action.lineId)
        if (filtered.length === 0) break
        set({ lines: filtered, undoAction: null, isDirty: true })
        break
      }
      case 'update_text': {
        set({
          lines: lineOps.updateLineText(get().lines, action.lineId, action.previousText),
          undoAction: null,
          isDirty: true,
        })
        break
      }
      case 'move_line': {
        set({
          lines: lineOps.moveLine(get().lines, action.fromIndex, action.toIndex),
          undoAction: null,
          isDirty: true,
        })
        break
      }
    }
  },

  captureEditStartSnapshot: () => {
    if (get().hasEditStartSnapshot) return
    set({
      editStartSnapshot: structuredClone(get().lines),
      hasEditStartSnapshot: true,
    })
  },

  restoreFromSnapshot: () => {
    const snapshot = get().editStartSnapshot
    if (!snapshot) return
    set({
      lines: snapshot,
      hasEditStartSnapshot: false,
      editStartSnapshot: null,
      undoAction: null,
      isDirty: true,
    })
  },

  setLockHolder: (holder) => set({ lockHolder: holder }),
  setIsLockedByMe: (v) => set({ isLockedByMe: v }),
  markClean: () => set({ isDirty: false }),
}))
