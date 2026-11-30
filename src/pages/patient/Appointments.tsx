import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import { CalendarPlus, Check, Clock, Phone, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { appointments } from '../../api'
import type { Appointment } from '../../api/types'
import { DateBlock, SpecialtyChip } from '../../components/Bits'
import { StatusBadge } from '../../components/ManageAppointment'
import { Button, Dialog, Empty, ErrorNotice, LoadError, Loading, Notice, PageHead } from '../../components/ui'
import { formatDate, formatTime, whenText } from '../../lib/format'

const TABS = ['pending', 'approved', 'rejected'] as const
const edge = { PENDING: 'bg-sun', APPROVED: 'bg-brand', REJECTED: 'bg-danger', CANCELLED: 'bg-line' }

function Progress({ status }: { status: Appointment['status'] }) {
  const { t } = useTranslation()
  const rejected = status === 'REJECTED'
  const steps = [['appointments.stepRequested', true], ['appointments.stepDecision', status !== 'PENDING'], ['appointments.stepVisit', false]] as const
  return (
    <ol className="mt-5 flex">
      {steps.map(([key, done], i) => {
        const bad = rejected && i === 1
        return (
          <li key={key} className="relative flex flex-1 flex-col items-center gap-1.5 text-center text-xs text-ink-soft">
            {i > 0 && <span className={`absolute end-[calc(50%+1rem)] top-[0.6875rem] h-0.5 w-[calc(100%-2rem)] ${done ? (bad ? 'bg-danger' : 'bg-brand') : 'bg-line'}`} aria-hidden />}
            <span className={`relative grid size-6 place-items-center rounded-full ${done ? (bad ? 'bg-danger text-white' : 'bg-brand text-white') : 'bg-white ring-2 ring-line ring-inset'}`} aria-hidden>{done && (bad ? <X className="size-3.5" /> : <Check className="size-3.5" />)}</span>
            {t(key)}
          </li>
        )
      })}
    </ol>
  )
}

export function Appointments() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const state = useLocation().state as { booked?: boolean; tab?: string } | null
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS.find((k) => k === state?.tab) ?? 'pending')
  const [target, setTarget] = useState<Appointment | null>(null)
  const lists = useQueries({ queries: TABS.map((k) => ({ queryKey: ['appointments', k], queryFn: () => appointments.mine(k) })) })
  const list = lists[TABS.indexOf(tab)]!
  const cancel = useMutation({
    mutationFn: (id: number) => appointments.cancel(id),
    onSuccess: () => { setTarget(null); void client.invalidateQueries({ queryKey: ['appointments'] }) },
  })
  const sorted = [...(list.data ?? [])].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  return (
    <>
      <PageHead title={t('nav.appointments')} text={t('appointments.sub')} action={<Link to="/doctors" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark"><CalendarPlus className="size-4" aria-hidden />{t('appointments.new')}</Link>} />
      {(cancel.isSuccess || state?.booked) && <div className="mb-5"><Notice kind="success">{t(cancel.isSuccess ? 'appointments.cancelled' : 'booking.done')}</Notice></div>}
      <div className="no-bar flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-line sm:w-fit" role="group" aria-label={t('nav.appointments')}>
        {TABS.map((k, i) => (
          <button key={k} type="button" aria-pressed={tab === k} aria-label={t(`status.${k}`)} onClick={() => setTab(k)} className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold whitespace-nowrap sm:px-5 ${tab === k ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'}`}>
            {t(`status.${k}`)}<span className={`rounded-full px-2 text-xs ${tab === k ? 'bg-white/20' : 'bg-mist'}`}>{lists[i]!.data?.length ?? 0}</span>
          </button>
        ))}
      </div>
      <div className="mt-5">
        {list.isPending ? <Loading /> : list.isError ? <LoadError error={list.error} retry={() => void list.refetch()} />
          : !sorted.length ? <Empty title={t('appointments.none')} action={<Link to="/doctors" className="font-semibold text-brand underline">{t('nav.doctors')}</Link>} />
          : <ul className="grid gap-5 md:grid-cols-2">{sorted.map((a) => (
              <li key={a.id} className="grid"><article className="rise relative flex flex-col overflow-hidden rounded-card bg-white p-5 ps-6 ring-1 ring-line">
                <span className={`absolute inset-y-0 start-0 w-1.5 ${edge[a.status]}`} aria-hidden />
                <div className="flex gap-4">
                  <DateBlock date={a.date} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2"><h2 className="font-bold break-words">{t('doctor.name', { name: a.doctorName })}</h2><StatusBadge status={a.status} /></div>
                    <div className="mt-1.5"><SpecialtyChip value={a.doctorSpecialization} /></div>
                    <p className="mt-2.5 flex flex-wrap items-center gap-x-2 text-sm"><Clock className="size-4 text-brand" aria-hidden /><b><bdi>{formatTime(a.time)}</bdi></b><span className="text-ink-soft">· {formatDate(t, a.date)} · {whenText(t, a.date)}</span></p>
                  </div>
                </div>
                <p className="mt-4 rounded-xl bg-mist px-3.5 py-2.5 text-sm break-words whitespace-pre-line">{a.description}</p>
                {a.rejectionReason && <p className="mt-3 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger"><b>{t('appointments.reason')}</b> {a.rejectionReason}</p>}
                <Progress status={a.status} />
                {(a.doctorPhoneNumber || a.status !== 'REJECTED') && <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
                  {a.doctorPhoneNumber && <a dir="ltr" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-dark" href={`tel:${a.doctorPhoneNumber}`}><Phone className="size-4" aria-hidden />{a.doctorPhoneNumber}</a>}
                  {a.status !== 'REJECTED' && <Button variant="quiet" onClick={() => { cancel.reset(); setTarget(a) }}>{t('appointments.cancel')}</Button>}
                </div>}
              </article></li>))}</ul>}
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
