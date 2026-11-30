import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from './ConfirmDialog'
import { Avatar } from './ui'

export interface Person { id: number; name: string; photo: string | null; line: ReactNode; chip?: ReactNode; email: string; phone: string }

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
      <ul className="grid gap-4 lg:grid-cols-2">
        {people.map((p) => (
          <li key={p.id} className="rise lift flex items-center gap-3 rounded-card bg-white p-4 ring-1 ring-line sm:gap-4">
            <Avatar name={p.name} src={p.photo} size="size-14" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="min-w-0"><p className="font-bold break-words"><bdi>{p.name}</bdi></p>{p.chip && <p className="my-1">{p.chip}</p>}<p className="text-sm text-ink-soft">{p.line}</p></div>
              <p className="flex flex-wrap gap-x-4 text-xs text-ink-soft"><bdi dir="ltr" className="break-all">{p.email}</bdi><bdi dir="ltr">{p.phone}</bdi></p>
            </div>
            <div className="flex shrink-0 flex-col self-start">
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
