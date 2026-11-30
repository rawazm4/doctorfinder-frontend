import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { manage } from '../../api'
import { ManageAppointment } from '../../components/ManageAppointment'
import { matches, SearchBox } from '../../components/SearchBox'
import { Empty, LoadError, Loading, Notice, PageHead } from '../../components/ui'

const TABS = ['pending', 'approved', 'rejected'] as const

export function DoctorAppointments() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((k) => k === params.get('status')) ?? 'pending'
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const list = useQuery({ queryKey: ['manage', 'mine', tab], queryFn: () => manage.mine(tab) })
  const shown = (list.data ?? []).filter((a) => matches(search, a.patientName, a.patientEmail, a.patientPhoneNumber))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`) * (tab === 'rejected' ? -1 : 1))
  return (
    <>
      <PageHead title={t('nav.appointments')} text={t('doctorArea.appointmentsSub')} />
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex w-full gap-1 rounded-xl bg-white p-1 ring-1 ring-line sm:w-fit" role="group" aria-label={t('field.status')}>
          {TABS.map((k) => (
            <button key={k} type="button" aria-pressed={tab === k} onClick={() => { setMessage(''); setParams({ status: k }, { replace: true }) }} className={`min-h-10 flex-1 rounded-lg px-4 text-sm font-semibold whitespace-nowrap ${tab === k ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'}`}>{t(`status.${k}`)}</button>
          ))}
        </div>
        <SearchBox label={t('admin.searchPatients')} value={search} onChange={setSearch} />
      </div>
      {message && <div className="mt-4"><Notice kind="success">{message}</Notice></div>}
      <div className="mt-5">
        {list.isPending ? <Loading /> : list.isError ? <LoadError error={list.error} retry={() => void list.refetch()} />
          : !shown.length ? <Empty title={t(list.data.length ? 'admin.noMatch' : 'appointments.none')} />
          : <>
              <p role="status" className="mb-3 text-sm text-ink-soft">{t('admin.appointments', { count: shown.length })}</p>
              <ul className="grid gap-4 md:grid-cols-2">{shown.map((a) => <li key={a.id} className="grid"><ManageAppointment a={a} onDone={setMessage} /></li>)}</ul>
            </>}
      </div>
    </>
  )
}
