import { useState, useEffect, useCallback } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { useEditorStore } from '@/stores/editorStore'
import { LineItemNormal } from './LineItemNormal'
import { SortableLineItem } from './SortableLineItem'

export function LineList() {
  const lines = useEditorStore((s) => s.lines)
  const mode = useEditorStore((s) => s.mode)
  const addLine = useEditorStore((s) => s.addLine)
  const updateLineText = useEditorStore((s) => s.updateLineText)
  const deleteLine = useEditorStore((s) => s.deleteLine)
  const moveLine = useEditorStore((s) => s.moveLine)
  const captureEditStartSnapshot = useEditorStore((s) => s.captureEditStartSnapshot)

  const [focusLineId, setFocusLineId] = useState<string | null>(null)

  // 初回ロード時、最初の行へ自動でカーソルを置く（"打つ場所"を分かりやすく）
  useEffect(() => {
    if (lines.length > 0 && focusLineId === null) {
      setFocusLineId(lines[0].id)
    }
  }, [lines, focusLineId])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    })
  )

  const handleEnter = useCallback(
    (lineId: string) => {
      const newLine = addLine(lineId)
      setFocusLineId(newLine.id)
    },
    [addLine]
  )

  const handleBackspaceEmpty = useCallback(
    (lineId: string) => {
      const index = lines.findIndex((l) => l.id === lineId)
      if (index <= 0) return
      const prevLineId = lines[index - 1].id
      deleteLine(lineId)
      setFocusLineId(prevLineId)
    },
    [lines, deleteLine]
  )

  const handleFocus = useCallback(() => {
    captureEditStartSnapshot()
  }, [captureEditStartSnapshot])

  const handleSwipeDelete = useCallback(
    (lineId: string) => {
      deleteLine(lineId)
    },
    [deleteLine]
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return

      const fromIndex = lines.findIndex((l) => l.id === active.id)
      const toIndex = lines.findIndex((l) => l.id === over.id)
      if (fromIndex !== -1 && toIndex !== -1) {
        moveLine(fromIndex, toIndex)
      }
    },
    [lines, moveLine]
  )

  if (mode === 'normal') {
    return (
      <div className="flex-1 overflow-y-auto">
        {lines.map((line) => (
          <LineItemNormal
            key={line.id}
            line={line}
            autoFocus={line.id === focusLineId}
            onTextChange={updateLineText}
            onEnter={handleEnter}
            onBackspaceEmpty={handleBackspaceEmpty}
            onFocus={handleFocus}
          />
        ))}
      </div>
    )
  }

  // Swipe mode with drag & drop
  const lineIds = lines.map((l) => l.id)

  return (
    <div className="flex-1 overflow-y-auto">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={lineIds} strategy={verticalListSortingStrategy}>
          {lines.map((line) => (
            <SortableLineItem
              key={line.id}
              line={line}
              onDelete={handleSwipeDelete}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  )
}
