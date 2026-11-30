import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, Clock } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { admin, manage } from '../api'
import type { Appointment, AppointmentStatus } from '../api/types'
import { formatDate, formatTime, isoDate, label, timeSlots } from '../lib/format'
import { ConfirmDialog } from './ConfirmDialog'
import { Button, Card, ErrorNotice, Input, Select, Textarea } from './ui'

const badge: Record<AppointmentStatus, string> = { PENDING: 'bg-sun-soft text-sun-ink', APPROVED: 'bg-brand-soft text-brand-dark', REJECTED: 'bg-danger-soft text-danger', CANCELLED: 'bg-mist text-ink-soft' }
export const StatusBadge = ({ status }: { status: AppointmentStatus }) => {
  const { t } = useTranslation()
  return <span className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${badge[status]}`}>{t(`status.${status.toLowerCase()}`)}</span>
}
const Contact = ({ phone, email }: { phone: string | null; email: string | null }) => (
  <p className="flex flex-wrap gap-x-4 text-sm">
    {phone && <a dir="ltr" className="text-brand hover:underline" href={`tel:${phone}`}>{phone}</a>}
    {email && <a dir="ltr" className="break-all text-brand hover:underline" href={`mailto:${email}`}>{email}</a>}
  </p>
)

/** An appointment with approve, reject and reschedule. Admins also see the doctor and can delete. */
export function ManageAppointment({ a, forAdmin, onDone }: { a: Appointment; forAdmin?: boolean; onDone: (message: string) => void }) {
  const { t } = useTranslation()
  const client = useQueryClient()
  const [dialog, setDialog] = useState<'reject' | 'time' | 'delete' | null>(null)
  const [reason, setReason] = useState('')
  const [date, setDate] = useState(a.date)
  const [time, setTime] = useState(formatTime(a.time))
  const [tried, setTried] = useState(false)
  const action = useMutation({
    mutationFn: async ({ run }: { run: () => Promise<unknown>; message: string }) => run(),
    onSuccess: (_d, v) => { setDialog(null); onDone(t(v.message)); return client.invalidateQueries({ queryKey: ['manage'] }) },
  })
  const open = (d: typeof dialog) => { action.reset(); setTried(false); setReason(''); setDate(a.date); setTime(formatTime(a.time)); setDialog(d) }
  const close = () => { if (!action.isPending) setDialog(null) }
  const active = a.status === 'PENDING' || a.status === 'APPROVED'
  const today = isoDate(new Date())
  const slots = date >= today ? timeSlots(date) : []
  const choices = date === a.date && slots.length && !slots.includes(formatTime(a.time)) ? [formatTime(a.time), ...slots] : slots
  const dialogError = dialog ? action.error : null

  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><h3 className="font-bold break-words">{a.patientName}</h3><Contact phone={a.patientPhoneNumber} email={a.patientEmail} /></div>
        <StatusBadge status={a.status} />
      </div>
      {forAdmin && <p className="mt-3 text-sm"><b>{t('doctor.name', { name: a.doctorName })}</b> · <bdi>{label(t, 'specialty', a.doctorSpecialization)}</bdi></p>}
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
        <span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-brand" aria-hidden />{formatDate(t, a.date)}</span>
        <span className="inline-flex items-center gap-2"><Clock className="size-4 text-brand" aria-hidden /><bdi>{formatTime(a.time)}</bdi></span>
      </p>
      <p className="mt-3 text-sm break-words whitespace-pre-line text-ink-soft">{a.description}</p>
      {a.rejectionReason && <p className="mt-3 rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger"><b>{t('appointments.reason')}</b> {a.rejectionReason}</p>}
      {!dialog && action.error ? <div className="mt-3"><ErrorNotice error={action.error} /></div> : null}
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        {a.status === 'PENDING' && <Button busy={action.isPending && !dialog} onClick={() => action.mutate({ run: () => manage.approve(a.id), message: 'manage.approved' })}>{t('manage.approve')}</Button>}
        {active && <Button variant="quiet" onClick={() => open('time')}>{t('manage.reschedule')}</Button>}
        {active && <Button variant="quiet" onClick={() => open('reject')}>{t('manage.reject')}</Button>}
        {forAdmin && <Button variant="quiet" className="text-danger!" onClick={() => open('delete')}>{t('common.delete')}</Button>}
      </div>
      <ConfirmDialog open={dialog === 'reject'} title={t('manage.rejectTitle')} confirm={t('manage.reject')} danger busy={action.isPending} error={dialogError} onClose={close}
        onConfirm={() => action.mutate({ run: () => manage.reject(a.id, reason.trim() || null), message: 'manage.rejected' })}>
        <Textarea label={t('field.rejectReason')} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} />
      </ConfirmDialog>
      <ConfirmDialog open={dialog === 'time'} title={t('manage.rescheduleTitle')} confirm={t('common.save')} busy={action.isPending} error={dialogError} onClose={close}
        onConfirm={() => { setTried(true); if (choices.includes(time)) action.mutate({ run: () => manage.reschedule(a.id, date, `${time}:00`), message: 'manage.rescheduled' }) }}>
        <Input type="date" min={today} label={t('field.date')} value={date} error={date < today ? t('form.pastDate') : undefined} onChange={(e) => { action.reset(); setDate(e.target.value) }} />
        <Select label={t('field.time')} value={choices.includes(time) ? time : ''} error={tried && choices.length && !choices.includes(time) ? t('form.required') : undefined} hint={date >= today && !choices.length ? t('booking.noTimes') : undefined} onChange={(e) => { action.reset(); setTime(e.target.value) }}>
          <option value="">{t('common.choose')}</option>
          {choices.map((s) => <option key={s}>{s}</option>)}
        </Select>
      </ConfirmDialog>
      <ConfirmDialog open={dialog === 'delete'} title={t('admin.deleteAppointmentTitle')} confirm={t('common.delete')} danger busy={action.isPending} error={dialogError} onClose={close}
        onConfirm={() => action.mutate({ run: () => admin.deleteAppointment(a.id), message: 'admin.deleted' })}>
        <p>{t('admin.deleteAppointmentText', { patient: a.patientName, doctor: a.doctorName, date: formatDate(t, a.date), time: formatTime(a.time) })}</p>
      </ConfirmDialog>
    </Card>
  )
}
