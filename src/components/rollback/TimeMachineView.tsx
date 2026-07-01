import { useState, useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, History } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SnapshotCard, type SnapshotData } from './SnapshotCard'
import { RestoreConfirm } from './RestoreConfirm'

interface TimeMachineViewProps {
  snapshots: SnapshotData[]
  onRestore: (snapshotData: SnapshotData) => void
  onClose: () => void
}

export function TimeMachineView({
  snapshots,
  onRestore,
  onClose,
}: TimeMachineViewProps) {
  const { t } = useTranslation()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [showConfirm, setShowConfirm] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault()
      if (e.deltaY > 20 && selectedIndex < snapshots.length - 1) {
        setSelectedIndex((i) => i + 1)
      } else if (e.deltaY < -20 && selectedIndex > 0) {
        setSelectedIndex((i) => i - 1)
      }
    },
    [selectedIndex, snapshots.length]
  )

  // Touch handling for mobile
  const touchStartY = useRef(0)
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY
  }, [])

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const deltaY = touchStartY.current - e.changedTouches[0].clientY
      if (deltaY > 40 && selectedIndex < snapshots.length - 1) {
        setSelectedIndex((i) => i + 1)
      } else if (deltaY < -40 && selectedIndex > 0) {
        setSelectedIndex((i) => i - 1)
      }
    },
    [selectedIndex, snapshots.length]
  )

  const handleRestore = useCallback(() => {
    const snapshot = snapshots[selectedIndex]
    if (snapshot) {
      onRestore(snapshot)
    }
    setShowConfirm(false)
  }, [snapshots, selectedIndex, onRestore])

  if (snapshots.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-background/95 backdrop-blur-sm">
        <header className="flex h-14 items-center gap-3 border-b px-4">
          <Button variant="ghost" size="sm" onClick={onClose}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h2 className="font-semibold">{t('rollback.title')}</h2>
        </header>
        <div className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">{t('rollback.no_snapshots')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-gradient-to-b from-background via-background to-background/80">
      {/* Starfield / deep space background effect */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex h-14 shrink-0 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onClose}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">{t('rollback.title')}</h2>
          </div>
        </div>
        <span className="text-sm text-muted-foreground">
          {selectedIndex + 1} / {snapshots.length}
        </span>
      </header>

      {/* 3D Snapshot Stack */}
      <div
        ref={scrollContainerRef}
        className="relative flex flex-1 items-center justify-center"
        style={{ perspective: '1200px' }}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="relative h-[400px] w-full"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {snapshots.map((snapshot, i) => (
            <SnapshotCard
              key={snapshot.id}
              snapshot={snapshot}
              index={i}
              selectedIndex={selectedIndex}
              onSelect={setSelectedIndex}
            />
          ))}
        </div>
      </div>

      {/* Navigation dots */}
      <div className="flex justify-center gap-1.5 py-2">
        {snapshots.map((_, i) => (
          <button
            key={i}
            onClick={() => setSelectedIndex(i)}
            className={`h-2 rounded-full transition-all duration-200 ${
              i === selectedIndex
                ? 'w-6 bg-primary'
                : 'w-2 bg-muted-foreground/30'
            }`}
          />
        ))}
      </div>

      {/* Restore button */}
      <div className="relative z-10 shrink-0 border-t bg-background/80 p-4 backdrop-blur-sm">
        <Button
          className="w-full gap-2"
          size="lg"
          onClick={() => setShowConfirm(true)}
        >
          <History className="h-4 w-4" />
          {t('rollback.restore')}
        </Button>
      </div>

      <RestoreConfirm
        open={showConfirm}
        onConfirm={handleRestore}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  )
}
