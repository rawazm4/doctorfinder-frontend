import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { manage } from '../../api'
import type { Appointment } from '../../api/types'
import { ManageAppointment } from '../../components/ManageAppointment'
import { Empty, LoadError, Loading, Notice } from '../../components/ui'
import { formatDate, isoDate } from '../../lib/format'

const byTime = (a: Appointment, b: Appointment) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)

export function Today() {
  const { t } = useTranslation()
  const [message, setMessage] = useState('')
  const refetchInterval = 60_000 // new requests appear without reloading
  const pending = useQuery({ queryKey: ['manage', 'mine', 'pending'], queryFn: () => manage.mine('pending'), refetchInterval })
  const approved = useQuery({ queryKey: ['manage', 'mine', 'approved'], queryFn: () => manage.mine('approved'), refetchInterval })
  const failed = [pending, approved].find((q) => q.isLoadingError)
  if (failed) return <LoadError error={failed.error} retry={() => { void pending.refetch(); void approved.refetch() }} />
  if (!pending.data || !approved.data) return <Loading />

  const today = isoDate(new Date())
  const visits = approved.data.filter((a) => a.date === today).sort(byTime)
  const upcoming = approved.data.filter((a) => a.date > today)
  const waiting = [...pending.data].sort(byTime)
  const totals = [['doctorArea.waiting', waiting.length, 'pending', 'bg-ink text-white'], ['doctorArea.today', visits.length, 'approved', 'bg-white ring-1 ring-line'], ['doctorArea.upcoming', upcoming.length, 'approved', 'bg-white ring-1 ring-line']] as const
  const cards = (items: Appointment[]) => <ul className="grid gap-4 md:grid-cols-2">{items.map((a) => <li key={a.id} className="grid"><ManageAppointment a={a} onDone={setMessage} /></li>)}</ul>
  return (
    <>
      <h1 className="text-2xl font-extrabold">{formatDate(t, today)}</h1>
      <ul className="mt-5 grid grid-cols-3 gap-3">
        {totals.map(([key, n, tab, look]) => (
          <li key={key} className="grid"><Link to={`/doctor/appointments?status=${tab}`} className={`rounded-card p-4 hover:brightness-95 sm:p-5 ${look}`}><span className="block text-3xl font-extrabold">{n}</span><span className="text-xs opacity-85 sm:text-sm">{t(key)}</span></Link></li>
        ))}
      </ul>
      {message && <div className="mt-5"><Notice kind="success">{message}</Notice></div>}
      <h2 className="mt-8 mb-4 text-lg font-bold">{t('doctorArea.waiting')}</h2>
      {waiting.length ? cards(waiting.slice(0, 4)) : <Empty title={t('doctorArea.noneWaiting')} />}
      <h2 className="mt-8 mb-4 text-lg font-bold">{t('doctorArea.today')}</h2>
      {visits.length ? cards(visits) : <Empty title={t('doctorArea.noneToday')} />}
    </>
  )
}
