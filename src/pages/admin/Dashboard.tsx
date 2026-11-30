import { useQuery } from '@tanstack/react-query'
import { Ban, CalendarDays, CheckCircle2, Hourglass, Plus, Stethoscope, UsersRound, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { admin } from '../../api'
import { BarList, StatTile } from '../../components/Bits'
import { Hero } from '../../components/Hero'
import { ManageAppointment } from '../../components/ManageAppointment'
import { Card, Empty, LoadError, Loading, Notice } from '../../components/ui'
import { label } from '../../lib/format'
import { lookOf } from '../../lib/specialty'

const STATUS = [['PENDING', Hourglass, '#7a4f00', '#fdf1d6'], ['APPROVED', CheckCircle2, '#095f58', '#dff1ee'], ['REJECTED', XCircle, '#b3362b', '#fbe6e3'], ['CANCELLED', Ban, '#4a6664', '#f1f6f5']] as const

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
  const perSpecialty = new Map<string, number>()
  for (const d of doctors.data) perSpecialty.set(d.specialization, (perSpecialty.get(d.specialization) ?? 0) + 1)
  const quick = 'inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold'
  return (
    <>
      <Hero title={t('admin.hello')} text={t('admin.sub')}>
        <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label={t('admin.quick')}>
          <Link to="/admin/doctors/new" className={`${quick} bg-sun text-ink hover:brightness-95`}><Plus className="size-4" aria-hidden />{t('admin.addDoctor')}</Link>
          <Link to="/admin/patients" className={`${quick} bg-white/15 text-white hover:bg-white/25`}><UsersRound className="size-4" aria-hidden />{t('admin.managePatients')}</Link>
        </div>
      </Hero>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile tone="dark" Icon={Hourglass} value={pending.length} text={t('admin.totalPending')} to="/admin/appointments?status=PENDING" />
        <StatTile Icon={CalendarDays} value={appointments.data.length} text={t('admin.totalAll')} to="/admin/appointments" />
        <StatTile Icon={Stethoscope} value={doctors.data.length} text={t('admin.totalDoctors')} to="/admin/doctors" />
        <StatTile Icon={UsersRound} value={patients.data.length} text={t('admin.totalPatients')} to="/admin/patients" />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card><h2 className="mb-5 font-bold">{t('admin.byStatus')}</h2>
          <BarList rows={STATUS.map(([s, Icon, ink, tint]) => ({ key: s, label: t(`status.${s.toLowerCase()}`), value: appointments.data.filter((a) => a.status === s).length, Icon, ink, tint }))} /></Card>
        <Card><h2 className="mb-5 font-bold">{t('admin.bySpecialty')}</h2>
          {perSpecialty.size ? <BarList columns rows={[...perSpecialty].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([s, value]) => ({ key: s, label: label(t, 'specialty', s), value, ...lookOf(s) }))} /> : <p className="text-sm text-ink-soft">{t('admin.noDoctors')}</p>}</Card>
      </div>
      <div className="mt-9 mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{t('admin.waiting')}</h2>
        <Link to="/admin/appointments" className="text-sm font-semibold text-brand hover:underline">{t('admin.seeAll')}</Link>
      </div>
      {message && <div className="mb-4"><Notice kind="success">{message}</Notice></div>}
      {pending.length ? <ul className="grid gap-5 md:grid-cols-2">{pending.slice(0, 4).map((a) => <li key={a.id} className="grid"><ManageAppointment a={a} forAdmin onDone={setMessage} /></li>)}</ul>
        : <Empty title={t('admin.noneWaiting')} />}
    </>
  )
}
