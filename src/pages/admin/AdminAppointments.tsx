import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { admin } from '../../api'
import { ManageAppointment } from '../../components/ManageAppointment'
import { matches, SearchBox } from '../../components/SearchBox'
import { Empty, LoadError, Loading, Notice, PageHead, Select } from '../../components/ui'

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']

export function AdminAppointments() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const status = STATUSES.includes(params.get('status') ?? '') ? params.get('status')! : ''
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const list = useQuery({ queryKey: ['manage', 'appointments'], queryFn: admin.appointments })
  // Newest date first
  const shown = (list.data ?? []).filter((a) => (!status || a.status === status) && matches(search, a.doctorName, a.patientName, a.patientEmail, a.doctorEmail))
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
  return (
    <>
      <PageHead title={t('nav.appointments')} text={t('admin.appointmentsSub')} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-52"><Select label={t('field.status')} value={status} onChange={(e) => setParams(e.target.value ? { status: e.target.value } : {}, { replace: true })}>
          <option value="">{t('common.all')}</option>
          {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s.toLowerCase()}`)}</option>)}
        </Select></div>
        <SearchBox label={t('admin.searchAppointments')} value={search} onChange={setSearch} />
      </div>
      {message && <div className="mt-4"><Notice kind="success">{message}</Notice></div>}
      <div className="mt-5">
        {list.isPending ? <Loading /> : list.isError ? <LoadError error={list.error} retry={() => void list.refetch()} />
          : !shown.length ? <Empty title={t(list.data.length ? 'admin.noMatch' : 'appointments.none')} />
          : <>
              <p role="status" className="mb-3 text-sm text-ink-soft">{t('admin.appointments', { count: shown.length })}</p>
              <ul className="grid gap-4 md:grid-cols-2">{shown.map((a) => <li key={a.id} className="grid"><ManageAppointment a={a} forAdmin onDone={setMessage} /></li>)}</ul>
            </>}
      </div>
    </>
  )
}
