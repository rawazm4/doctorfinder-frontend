import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from './ConfirmDialog'
import { Avatar } from './ui'

export interface Person { id: number; name: string; photo: string | null; line: ReactNode; email: string; phone: string }

export function PersonList({ people, path, kind, remove, onDone }: {
  people: Person[]; path: string; kind: 'Doctor' | 'Patient'; remove: (id: number) => Promise<unknown>; onDone: (message: string) => void
}) {
  const { t } = useTranslation()
  const client = useQueryClient()
  const [target, setTarget] = useState<Person | null>(null)
  const del = useMutation({
    mutationFn: remove,
    onSuccess: () => { setTarget(null); onDone(t('admin.deleted')); return client.invalidateQueries({ queryKey: ['manage'] }) },
  })
  return (
    <>
      <ul className="divide-y divide-line overflow-hidden rounded-card bg-white ring-1 ring-line">
        {people.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-4 sm:gap-4">
            <Avatar name={p.name} src={p.photo} size="size-12" />
            <div className="grid min-w-0 flex-1 gap-x-6 md:grid-cols-2 md:items-center">
              <div className="min-w-0"><p className="font-bold break-words"><bdi>{p.name}</bdi></p><p className="text-sm text-brand-dark">{p.line}</p></div>
              <div className="min-w-0 text-sm text-ink-soft"><p className="break-all"><bdi dir="ltr">{p.email}</bdi></p><p><bdi dir="ltr">{p.phone}</bdi></p></div>
            </div>
            <div className="flex shrink-0 flex-col sm:flex-row">
              <Link to={`${path}/${p.id}`} aria-label={t('admin.editLabel', { name: p.name })} title={t('common.edit')} className="grid size-11 place-items-center rounded-xl text-brand hover:bg-brand-soft"><Pencil className="size-4" aria-hidden /></Link>
              <button type="button" aria-label={t('admin.deleteLabel', { name: p.name })} title={t('common.delete')} onClick={() => { del.reset(); setTarget(p) }} className="grid size-11 place-items-center rounded-xl text-danger hover:bg-danger-soft"><Trash2 className="size-4" aria-hidden /></button>
            </div>
          </li>
        ))}
      </ul>
      <ConfirmDialog open={!!target} title={t(`admin.delete${kind}Title`)} confirm={t('common.delete')} danger busy={del.isPending} error={del.error}
        onClose={() => { if (!del.isPending) setTarget(null) }} onConfirm={() => target && del.mutate(target.id)}>
        <p>{t(`admin.delete${kind}Text`, { name: target?.name })}</p>
      </ConfirmDialog>
    </>
  )
}
