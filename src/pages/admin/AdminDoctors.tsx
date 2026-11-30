import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { admin } from '../../api'
import { SpecialtyChip, Stars } from '../../components/Bits'
import { PersonList } from '../../components/PersonList'
import { matches, SearchBox } from '../../components/SearchBox'
import { Joined } from '../../components/Text'
import { Empty, LoadError, Loading, Notice, PageHead } from '../../components/ui'
import { label } from '../../lib/format'

export function AdminDoctors() {
  const { t } = useTranslation()
  const state = useLocation().state as { message?: string } | null
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const list = useQuery({ queryKey: ['manage', 'doctors'], queryFn: admin.doctors })
  const shown = (list.data ?? []).filter((d) => matches(search, d.user.firstName, d.user.lastName, d.user.email, d.specialization, label(t, 'specialty', d.specialization), d.city, label(t, 'place', d.city), d.phoneNumber))
  const note = message || (state?.message && t(state.message))
  return (
    <>
      <PageHead title={t('nav.adminDoctors')} text={t('admin.doctorsSub')} action={<Link to="/admin/doctors/new" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark"><Plus className="size-4" aria-hidden />{t('admin.addDoctor')}</Link>} />
      <div><SearchBox label={t('admin.searchDoctors')} value={search} onChange={setSearch} /></div>
      {note && <div className="mt-4"><Notice kind="success">{note}</Notice></div>}
      <div className="mt-5">
        {list.isPending ? <Loading /> : list.isError ? <LoadError error={list.error} retry={() => void list.refetch()} />
          : !shown.length ? <Empty title={t(list.data.length ? 'admin.noMatch' : 'admin.noDoctors')} />
          : <>
              <p role="status" className="mb-3 text-sm text-ink-soft">{t('admin.doctors', { count: shown.length })}</p>
              <PersonList kind="Doctor" path="/admin/doctors" remove={admin.deleteDoctor} onDone={setMessage} people={shown.map((d) => ({ chip: <span className="flex flex-wrap items-center gap-x-3 gap-y-1"><SpecialtyChip value={d.specialization} /><Stars value={d.rating} /></span>,
                id: d.id, name: `${d.user.firstName} ${d.user.lastName}`, photo: d.user.profilePicture, email: d.user.email, phone: d.phoneNumber,
                line: <Joined parts={[d.practiceName, label(t, 'place', d.city)]} /> }))} />
            </>}
      </div>
    </>
  )
}
