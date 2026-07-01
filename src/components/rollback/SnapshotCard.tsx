import { Clock, User } from 'lucide-react'
import type { Line } from '@/types/editor'

export interface SnapshotData {
  id: string
  title: string
  data: Line[]
  createdByName: string
  createdAt: string
  snapshotType: 'edit_start' | 'manual' | 'auto'
}

interface SnapshotCardProps {
  snapshot: SnapshotData
  index: number
  selectedIndex: number
  onSelect: (index: number) => void
}

export function SnapshotCard({
  snapshot,
  index,
  selectedIndex,
  onSelect,
}: SnapshotCardProps) {
  const isSelected = index === selectedIndex
  const distance = index - selectedIndex

  // 3D perspective: cards further from selection appear smaller and further back
  const translateZ = -Math.abs(distance) * 40
  const translateY = distance * 80
  const scale = isSelected ? 1 : Math.max(0.75, 1 - Math.abs(distance) * 0.08)
  const opacity = isSelected ? 1 : Math.max(0.3, 1 - Math.abs(distance) * 0.2)

  const date = new Date(snapshot.createdAt)
  const dateStr = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`

  // Preview: first 3 lines of content
  const preview = snapshot.data
    .slice(0, 3)
    .map((l) => l.text)
    .filter(Boolean)
    .join(' / ')

  return (
    <button
      onClick={() => onSelect(index)}
      className={`
        absolute left-1/2 w-[85%] max-w-md -translate-x-1/2 cursor-pointer rounded-xl border-2
        bg-card p-4 text-left shadow-lg transition-all duration-300 ease-out
        ${isSelected
          ? 'border-primary shadow-2xl shadow-primary/20'
          : 'border-border/50 hover:border-border'
        }
      `}
      style={{
        transform: `translate(-50%, ${translateY}px) translateZ(${translateZ}px) scale(${scale})`,
        opacity,
        zIndex: 100 - Math.abs(distance),
      }}
    >
      {/* Header */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span className={`text-sm font-medium ${isSelected ? 'text-primary' : 'text-foreground'}`}>
            {dateStr}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <User className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {snapshot.createdByName}
          </span>
        </div>
      </div>

      {/* Title */}
      {snapshot.title && (
        <p className="mb-1 text-sm font-medium text-foreground">
          {snapshot.title}
        </p>
      )}

      {/* Content preview */}
      <p className="line-clamp-2 text-xs text-muted-foreground">
        {preview || '\u00A0'}
      </p>

      {/* Line count */}
      <div className="mt-2 text-xs text-muted-foreground/60">
        {snapshot.data.length} lines
      </div>
    </button>
  )
}
