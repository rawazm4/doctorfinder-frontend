import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Dialog, ErrorNotice } from './ui'

export function ConfirmDialog({ open, title, confirm, danger, busy, error, onClose, onConfirm, children }: {
  open: boolean; title: string; confirm: string; danger?: boolean; busy: boolean; error: unknown
  onClose: () => void; onConfirm: () => void; children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <Dialog open={open} title={title} onClose={onClose}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); onConfirm() }}>
        <div className="space-y-4 text-ink-soft">{children}<ErrorNotice error={error} /></div>
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <Button variant="quiet" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant={danger ? 'danger' : 'primary'} busy={busy}>{confirm}</Button>
        </div>
      </form>
    </Dialog>
  )
}
