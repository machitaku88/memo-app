import { useTranslation } from 'react-i18next'
import { Undo2, Type, SwatchBook } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RollbackButton } from '@/components/rollback/RollbackButton'
import { useEditorStore } from '@/stores/editorStore'
import type { EditorMode } from '@/types/editor'

interface EditorToolbarProps {
  onRollbackOpen: () => void
}

export function EditorToolbar({ onRollbackOpen }: EditorToolbarProps) {
  const { t } = useTranslation()
  const mode = useEditorStore((s) => s.mode)
  const undoAction = useEditorStore((s) => s.undoAction)
  const hasEditStartSnapshot = useEditorStore((s) => s.hasEditStartSnapshot)
  const setMode = useEditorStore((s) => s.setMode)
  const undo = useEditorStore((s) => s.undo)

  const toggleMode = () => {
    const next: EditorMode = mode === 'normal' ? 'swipe' : 'normal'
    setMode(next)
  }

  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b bg-muted/30 px-3">
      <Button
        variant={mode === 'normal' ? 'default' : 'outline'}
        size="sm"
        onClick={toggleMode}
        className="gap-1.5"
      >
        {mode === 'normal' ? (
          <>
            <Type className="h-4 w-4" />
            {t('editor.mode.normal')}
          </>
        ) : (
          <>
            <SwatchBook className="h-4 w-4" />
            {t('editor.mode.swipe')}
          </>
        )}
      </Button>

      <div className="flex-1" />

      <RollbackButton
        hasSnapshots={hasEditStartSnapshot}
        onClick={onRollbackOpen}
      />

      <Button
        variant="ghost"
        size="sm"
        onClick={undo}
        disabled={!undoAction}
        className="gap-1.5"
      >
        <Undo2 className="h-4 w-4" />
        {t('editor.undo')}
      </Button>
    </div>
  )
}
