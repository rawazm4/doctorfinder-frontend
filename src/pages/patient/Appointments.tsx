import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, Clock } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { appointments } from '../../api'
import type { Appointment } from '../../api/types'
import { Button, Card, Dialog, Empty, ErrorNotice, LoadError, Loading, Notice } from '../../components/ui'
import { formatDate, formatTime, label } from '../../lib/format'

const TABS = ['pending', 'approved', 'rejected'] as const
const badge = { pending: 'bg-sun-soft text-sun-ink', approved: 'bg-brand-soft text-brand-dark', rejected: 'bg-danger-soft text-danger' }

export function Appointments() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const booked = (useLocation().state as { booked?: boolean } | null)?.booked
  const [tab, setTab] = useState<(typeof TABS)[number]>('pending')
  const [target, setTarget] = useState<Appointment | null>(null)
  const list = useQuery({ queryKey: ['appointments', tab], queryFn: () => appointments.mine(tab) })
  const cancel = useMutation({
    mutationFn: (id: number) => appointments.cancel(id),
    onSuccess: () => { setTarget(null); void client.invalidateQueries({ queryKey: ['appointments'] }) },
  })
  const sorted = [...(list.data ?? [])].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  return (
    <>
      <h1 className="text-2xl font-extrabold">{t('nav.appointments')}</h1>
      <div className="mt-4 space-y-3">
        {cancel.isSuccess ? <Notice kind="success">{t('appointments.cancelled')}</Notice> : booked && <Notice kind="success">{t('booking.done')}</Notice>}
      </div>
      <div className="mt-4 flex gap-1 overflow-x-auto rounded-xl bg-white p-1 ring-1 ring-line sm:w-fit" role="group" aria-label={t('nav.appointments')}>
        {TABS.map((k) => (
          <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={`min-h-10 flex-1 rounded-lg px-4 text-sm font-semibold whitespace-nowrap ${tab === k ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'}`}>{t(`status.${k}`)}</button>
        ))}
      </div>
      <div className="mt-5">
        {list.isPending ? <Loading /> : list.isError ? <LoadError error={list.error} retry={() => void list.refetch()} />
          : !sorted.length ? <Empty title={t('appointments.none')} action={<Link to="/doctors" className="font-semibold text-brand underline">{t('nav.doctors')}</Link>} />
          : <ul className="grid gap-4 md:grid-cols-2">{sorted.map((a) => (
              <li key={a.id} className="grid"><Card className="flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><h2 className="font-bold break-words">{t('doctor.name', { name: a.doctorName })}</h2><p className="text-sm text-brand-dark">{label(t, 'specialty', a.doctorSpecialization)}</p></div>
                  <span className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${badge[tab]}`}>{t(`status.${tab}`)}</span>
                </div>
                <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
                  <span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-brand" aria-hidden />{formatDate(t, a.date)}</span>
                  <span className="inline-flex items-center gap-2"><Clock className="size-4 text-brand" aria-hidden /><bdi>{formatTime(a.time)}</bdi></span>
                </p>
                <p className="mt-3 text-sm break-words whitespace-pre-line text-ink-soft">{a.description}</p>
                {a.rejectionReason && <p className="mt-3 rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger"><b>{t('appointments.reason')}</b> {a.rejectionReason}</p>}
                {a.doctorPhoneNumber && <p className="mt-3 text-sm"><a dir="ltr" className="font-semibold text-brand hover:underline" href={`tel:${a.doctorPhoneNumber}`}>{a.doctorPhoneNumber}</a></p>}
                {tab !== 'rejected' && <div className="mt-auto pt-5"><Button variant="quiet" onClick={() => { cancel.reset(); setTarget(a) }}>{t('appointments.cancel')}</Button></div>}
              </Card></li>))}</ul>}
      </div>
      <Dialog open={!!target} title={t('appointments.cancelTitle')} onClose={() => setTarget(null)}>
        {target && <>
          <p className="text-ink-soft">{t('appointments.cancelText', { name: target.doctorName, date: formatDate(t, target.date), time: formatTime(target.time) })}</p>
          <div className="mt-4"><ErrorNotice error={cancel.error} /></div>
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <Button variant="quiet" onClick={() => setTarget(null)}>{t('appointments.keep')}</Button>
            <Button variant="danger" busy={cancel.isPending} onClick={() => cancel.mutate(target.id)}>{t('appointments.cancel')}</Button>
          </div>
        </>}
      </Dialog>
    </>
  )
}
