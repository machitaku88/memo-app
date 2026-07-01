import { useState, useRef } from 'react'
import { useDrag } from '@use-gesture/react'
import { Trash2, GripVertical } from 'lucide-react'
import type { Line } from '@/types/editor'

interface LineItemSwipeProps {
  line: Line
  onDelete: (lineId: string) => void
  dragHandleProps?: Record<string, unknown>
}

const DELETE_THRESHOLD_RATIO = 0.35

export function LineItemSwipe({ line, onDelete, dragHandleProps }: LineItemSwipeProps) {
  const [offsetX, setOffsetX] = useState(0)
  const [isRemoving, setIsRemoving] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const bind = useDrag(
    ({ movement: [mx], active, cancel }) => {
      if (isRemoving) {
        cancel()
        return
      }

      if (active) {
        // Only allow leftward swipe (negative)
        setOffsetX(Math.min(0, mx))
      } else {
        const width = containerRef.current?.offsetWidth ?? 300
        if (Math.abs(mx) > width * DELETE_THRESHOLD_RATIO) {
          setIsRemoving(true)
          setOffsetX(-width)
          setTimeout(() => onDelete(line.id), 200)
        } else {
          setOffsetX(0)
        }
      }
    },
    {
      axis: 'x',
      filterTaps: true,
    }
  )

  const progress = containerRef.current
    ? Math.min(Math.abs(offsetX) / (containerRef.current.offsetWidth * DELETE_THRESHOLD_RATIO), 1)
    : 0

  return (
    <div ref={containerRef} className="relative overflow-hidden border-b border-border/40">
      {/* Red background */}
      <div
        className="absolute inset-0 flex items-center justify-end px-4"
        style={{
          backgroundColor: `oklch(${0.577 + (1 - progress) * 0.2} ${0.245 * progress} 27.325)`,
          opacity: Math.max(0.3, progress),
        }}
      >
        <Trash2 className="h-5 w-5 text-white" />
      </div>

      {/* Swipeable content */}
      <div
        {...bind()}
        className="relative flex min-h-[44px] touch-pan-y items-center bg-background px-3"
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: isRemoving || offsetX === 0 ? 'transform 0.2s ease-out' : 'none',
        }}
      >
        <span className="flex-1 select-none py-2.5 text-base">
          {line.text || '\u00A0'}
        </span>
        {dragHandleProps && (
          <div
            {...dragHandleProps}
            className="flex h-full cursor-grab items-center px-1 text-muted-foreground/50 active:cursor-grabbing"
          >
            <GripVertical className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  )
}
