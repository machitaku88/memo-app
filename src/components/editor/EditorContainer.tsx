import { useEffect, useState, useCallback } from 'react'
import { useEditorStore } from '@/stores/editorStore'
import { createInitialLines } from '@/lib/lineOperations'
import { EditorToolbar } from './EditorToolbar'
import { LineList } from './LineList'
import { TimeMachineView } from '@/components/rollback/TimeMachineView'
import type { SnapshotData } from '@/components/rollback/SnapshotCard'
import type { Line } from '@/types/editor'

export function EditorContainer() {
  const documentId = useEditorStore((s) => s.documentId)
  const lines = useEditorStore((s) => s.lines)
  const editStartSnapshot = useEditorStore((s) => s.editStartSnapshot)
  const setDocument = useEditorStore((s) => s.setDocument)
  const restoreFromSnapshot = useEditorStore((s) => s.restoreFromSnapshot)
  const captureEditStartSnapshot = useEditorStore((s) => s.captureEditStartSnapshot)

  const [showTimeMachine, setShowTimeMachine] = useState(false)

  // Initialize with local document
  useEffect(() => {
    if (!documentId) {
      setDocument('local-draft', createInitialLines())
    }
  }, [documentId, setDocument])

  // Build snapshots list for TimeMachineView
  const buildSnapshots = useCallback((): SnapshotData[] => {
    const snapshots: SnapshotData[] = []

    // Current state (always shown as the latest "snapshot")
    snapshots.push({
      id: 'current',
      title: 'Current',
      data: lines,
      createdByName: 'You',
      createdAt: new Date().toISOString(),
      snapshotType: 'auto',
    })

    // Edit start snapshot
    if (editStartSnapshot) {
      snapshots.push({
        id: 'edit-start',
        title: 'Edit Start',
        data: editStartSnapshot,
        createdByName: 'You',
        createdAt: new Date(Date.now() - 60000).toISOString(), // approximation
        snapshotType: 'edit_start',
      })
    }

    return snapshots
  }, [lines, editStartSnapshot])

  const handleRestore = useCallback(
    (snapshot: SnapshotData) => {
      // Before restoring, capture current state as a snapshot (data never lost)
      captureEditStartSnapshot()

      // Restore from the selected snapshot
      if (snapshot.id === 'edit-start') {
        restoreFromSnapshot()
      } else {
        // For future Supabase snapshots, we'd set the lines directly
        const newLines = snapshot.data as Line[]
        setDocument(documentId ?? 'local-draft', newLines)
      }

      setShowTimeMachine(false)
    },
    [documentId, captureEditStartSnapshot, restoreFromSnapshot, setDocument]
  )

  return (
    <div className="flex flex-1 flex-col">
      <EditorToolbar onRollbackOpen={() => setShowTimeMachine(true)} />
      <LineList />

      {showTimeMachine && (
        <TimeMachineView
          snapshots={buildSnapshots()}
          onRestore={handleRestore}
          onClose={() => setShowTimeMachine(false)}
        />
      )}
    </div>
  )
}
