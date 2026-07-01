import { useTranslation } from 'react-i18next'
import { History } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface RollbackButtonProps {
  hasSnapshots: boolean
  onClick: () => void
}

export function RollbackButton({ hasSnapshots, onClick }: RollbackButtonProps) {
  const { t } = useTranslation()

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      disabled={!hasSnapshots}
      className="gap-1.5"
    >
      <History className="h-4 w-4" />
      {t('editor.rollback')}
    </Button>
  )
}
