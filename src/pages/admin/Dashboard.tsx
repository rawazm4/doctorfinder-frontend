import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { admin } from '../../api'
import { ManageAppointment } from '../../components/ManageAppointment'
import { Empty, LoadError, Loading, Notice } from '../../components/ui'

export function Dashboard() {
  const { t } = useTranslation()
  const [message, setMessage] = useState('')
  const doctors = useQuery({ queryKey: ['manage', 'doctors'], queryFn: admin.doctors })
  const patients = useQuery({ queryKey: ['manage', 'patients'], queryFn: admin.patients })
  const appointments = useQuery({ queryKey: ['manage', 'appointments'], queryFn: admin.appointments })
  const all = [doctors, patients, appointments]
  const failed = all.find((q) => q.isError)
  if (failed) return <LoadError error={failed.error} retry={() => all.forEach((q) => void q.refetch())} />
  if (!doctors.data || !patients.data || !appointments.data) return <Loading />

  const pending = appointments.data.filter((a) => a.status === 'PENDING').sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  const totals = [
    ['admin.totalPending', pending.length, '/admin/appointments?status=PENDING', 'bg-ink text-white'],
    ['admin.totalAll', appointments.data.length, '/admin/appointments', 'bg-white ring-1 ring-line'],
    ['admin.totalDoctors', doctors.data.length, '/admin/doctors', 'bg-white ring-1 ring-line'],
    ['admin.totalPatients', patients.data.length, '/admin/patients', 'bg-white ring-1 ring-line'],
  ] as const
  return (
    <>
      <h1 className="text-2xl font-extrabold">{t('nav.dashboard')}</h1>
      <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {totals.map(([key, n, to, look]) => (
          <li key={key} className="grid"><Link to={to} className={`rounded-card p-5 hover:brightness-95 ${look}`}><span className="block text-3xl font-extrabold">{n}</span><span className="text-sm opacity-85">{t(key)}</span></Link></li>
        ))}
      </ul>
      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{t('admin.waiting')}</h2>
        <Link to="/admin/appointments" className="text-sm font-semibold text-brand hover:underline">{t('admin.seeAll')}</Link>
      </div>
      {message && <div className="mb-4"><Notice kind="success">{message}</Notice></div>}
      {pending.length ? <ul className="grid gap-4 md:grid-cols-2">{pending.slice(0, 4).map((a) => <li key={a.id} className="grid"><ManageAppointment a={a} forAdmin onDone={setMessage} /></li>)}</ul>
        : <Empty title={t('admin.noneWaiting')} />}
    </>
  )
}
