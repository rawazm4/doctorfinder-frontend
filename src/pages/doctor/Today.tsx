import { useQuery } from '@tanstack/react-query'
import { CalendarCheck, CalendarClock, Hourglass } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { manage } from '../../api'
import type { Appointment } from '../../api/types'
import { DateBlock, StatTile } from '../../components/Bits'
import { Hero } from '../../components/Hero'
import { ManageAppointment } from '../../components/ManageAppointment'
import { Empty, LoadError, Loading, Notice } from '../../components/ui'
import { isoDate } from '../../lib/format'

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
  const cards = (items: Appointment[]) => <ul className="grid gap-4 md:grid-cols-2">{items.map((a) => <li key={a.id} className="grid"><ManageAppointment a={a} onDone={setMessage} /></li>)}</ul>
  return (
    <>
      <Hero title={t('doctorArea.hello')} text={t('doctorArea.sub')} side={<DateBlock date={today} dark />} />
      <div className="mt-5 grid grid-cols-3 gap-3">
        <StatTile tone="dark" Icon={Hourglass} value={waiting.length} text={t('doctorArea.waiting')} to="/doctor/appointments?status=pending" />
        <StatTile Icon={CalendarCheck} value={visits.length} text={t('doctorArea.today')} to="/doctor/appointments?status=approved" />
        <StatTile Icon={CalendarClock} value={upcoming.length} text={t('doctorArea.upcoming')} to="/doctor/appointments?status=approved" />
      </div>
      {message && <div className="mt-5"><Notice kind="success">{message}</Notice></div>}
      <h2 className="mt-8 mb-4 text-lg font-bold">{t('doctorArea.waiting')}</h2>
      {waiting.length ? cards(waiting.slice(0, 4)) : <Empty title={t('doctorArea.noneWaiting')} />}
      <h2 className="mt-8 mb-4 text-lg font-bold">{t('doctorArea.today')}</h2>
      {visits.length ? cards(visits) : <Empty title={t('doctorArea.noneToday')} />}
    </>
  )
}
