import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { admin } from '../../api'
import { PersonList } from '../../components/PersonList'
import { matches, SearchBox } from '../../components/SearchBox'
import { Joined } from '../../components/Text'
import { Empty, LoadError, Loading, Notice } from '../../components/ui'
import { label } from '../../lib/format'

export function AdminPatients() {
  const { t } = useTranslation()
  const state = useLocation().state as { message?: string } | null
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const list = useQuery({ queryKey: ['manage', 'patients'], queryFn: admin.patients })
  const shown = (list.data ?? []).filter((p) => matches(search, p.firstName, p.lastName, p.email, p.phoneNumber))
  const note = message || (state?.message && t(state.message))
  return (
    <>
      <h1 className="text-2xl font-extrabold">{t('nav.patients')}</h1>
      <div className="mt-5"><SearchBox label={t('admin.searchPatients')} value={search} onChange={setSearch} /></div>
      {note && <div className="mt-4"><Notice kind="success">{note}</Notice></div>}
      <div className="mt-5">
        {list.isPending ? <Loading /> : list.isError ? <LoadError error={list.error} retry={() => void list.refetch()} />
          : !shown.length ? <Empty title={t(list.data.length ? 'admin.noMatch' : 'admin.noPatients')} />
          : <>
              <p role="status" className="mb-3 text-sm text-ink-soft">{t('admin.patients', { count: shown.length })}</p>
              <PersonList kind="Patient" path="/admin/patients" remove={admin.deletePatient} onDone={setMessage} people={shown.map((p) => ({
                id: p.id, name: `${p.firstName} ${p.lastName}`, photo: p.profilePicture, email: p.email, phone: p.phoneNumber,
                line: <Joined parts={[label(t, 'place', p.province), label(t, 'gender', p.gender), String(p.age)]} /> }))} />
            </>}
      </div>
    </>
  )
}
