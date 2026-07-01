import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface RestoreConfirmProps {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function RestoreConfirm({ open, onConfirm, onCancel }: RestoreConfirmProps) {
  const { t } = useTranslation()

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t('rollback.restore')}</DialogTitle>
          <DialogDescription>
            {t('rollback.restore_confirm')}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
          <Button onClick={onConfirm}>
            {t('rollback.restore')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
