import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { doctors } from '../../api'
import { DoctorCard } from '../../components/DoctorCard'
import { Button, Empty, LoadError, Loading, Select } from '../../components/ui'
import { label } from '../../lib/format'

export function Doctors() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  const set = (k: string, v: string) => setParams((p) => { if (v) p.set(k, v); else p.delete(k); return p }, { replace: true })

  const [name, setName] = useState(get('name'))
  useEffect(() => { const id = setTimeout(() => { if (name.trim() !== get('name')) set('name', name.trim()) }, 350); return () => clearTimeout(id) }) // waits until typing stops
  const criteria = { name: get('name') || undefined, specialization: get('specialty') || undefined, city: get('city') || undefined, gender: get('gender') || undefined }
  const filtered = Object.values(criteria).some(Boolean)

  const all = useQuery({ queryKey: ['doctors'], queryFn: doctors.all })
  const categories = useQuery({ queryKey: ['categories'], queryFn: doctors.categories, staleTime: Infinity })
  const results = useQuery({ queryKey: ['doctors', 'search', criteria], queryFn: () => doctors.search(criteria), enabled: filtered, placeholderData: keepPreviousData })
  const view = filtered ? results : all
  const cities = [...new Set(all.data?.map((d) => d.city))].sort()
  const clear = () => { setName(''); setParams({}, { replace: true }) }

  return (
    <>
      <section className="rounded-card bg-ink p-5 text-white sm:p-8">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{t('doctors.title')}</h1>
        <label className="relative mt-5 block">
          <span className="sr-only">{t('doctors.searchLabel')}</span>
          <Search className="absolute start-4 top-1/2 size-5 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input type="search" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('doctors.searchLabel')} className="min-h-13 w-full rounded-xl bg-white ps-12 pe-4 text-base text-ink focus-visible:outline-sun" />
        </label>
      </section>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="col-span-2 sm:col-span-1"><Select label={t('field.specialty')} value={get('specialty')} onChange={(e) => set('specialty', e.target.value)}>
          <option value="">{t('common.all')}</option>
          {categories.data?.map((c) => <option key={c.id} value={c.name}>{label(t, 'specialty', c.name)}</option>)}
        </Select></div>
        <Select label={t('field.city')} value={get('city')} onChange={(e) => set('city', e.target.value)}>
          <option value="">{t('common.all')}</option>
          {cities.map((c) => <option key={c} value={c}>{label(t, 'place', c)}</option>)}
        </Select>
        <Select label={t('field.gender')} value={get('gender')} onChange={(e) => set('gender', e.target.value)}>
          <option value="">{t('common.all')}</option>
          {['Female', 'Male'].map((g) => <option key={g} value={g}>{label(t, 'gender', g)}</option>)}
        </Select>
      </div>
      <div className="mt-6">
        {view.isPending ? <Loading /> : view.isError ? <LoadError error={view.error} retry={() => void view.refetch()} />
          : view.data.length === 0 ? <Empty title={t('doctors.none')} text={filtered ? t('doctors.noneFiltered') : undefined} action={filtered && <Button variant="quiet" onClick={clear}>{t('doctors.clear')}</Button>} />
          : <>
              <p role="status" className="mb-3 text-sm text-ink-soft">{t('doctors.count', { count: view.data.length })}</p>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{view.data.map((d) => <li key={d.id} className="grid"><DoctorCard doctor={d} /></li>)}</ul>
            </>}
      </div>
    </>
  )
}
