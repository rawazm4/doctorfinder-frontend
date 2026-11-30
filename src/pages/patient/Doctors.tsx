import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query'
import { CalendarClock, LayoutGrid, Search, Stethoscope } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { appointments, doctors, profile } from '../../api'
import { DateBlock } from '../../components/Bits'
import { DoctorCard, doctorName } from '../../components/DoctorCard'
import { Hero } from '../../components/Hero'
import { StatusBadge } from '../../components/ManageAppointment'
import { Button, Empty, LoadError, Loading, Select } from '../../components/ui'
import { formatTime, isoDate, label, whenText } from '../../lib/format'
import { lookOf } from '../../lib/specialty'

export function Doctors() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  const set = (k: string, v: string) => setParams((p) => { if (v) p.set(k, v); else p.delete(k); return p }, { replace: true })

  const [name, setName] = useState(get('name'))
  useEffect(() => { const id = setTimeout(() => { if (name.trim() !== get('name')) set('name', name.trim()) }, 350); return () => clearTimeout(id) }) // waits until typing stops
  const criteria = { name: get('name') || undefined, specialization: get('specialty') || undefined, city: get('city') || undefined, gender: get('gender') || undefined }
  const filtered = Object.values(criteria).some(Boolean)

  const me = useQuery({ queryKey: ['profile'], queryFn: profile.get })
  const all = useQuery({ queryKey: ['doctors'], queryFn: doctors.all })
  const categories = useQuery({ queryKey: ['categories'], queryFn: doctors.categories, staleTime: Infinity })
  const results = useQuery({ queryKey: ['doctors', 'search', criteria], queryFn: () => doctors.search(criteria), enabled: filtered, placeholderData: keepPreviousData })
  const mine = useQueries({ queries: (['approved', 'pending'] as const).map((k) => ({ queryKey: ['appointments', k], queryFn: () => appointments.mine(k) })) })
  const upcoming = mine.flatMap((q) => q.data ?? []).filter((a) => a.date >= isoDate(new Date())).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  const next = upcoming[0]

  const view = filtered ? results : all
  const sort = get('sort') === 'name' ? 'name' : 'rating'
  const shown = [...(view.data ?? [])].sort((a, b) => (sort === 'rating' ? (b.rating ?? 0) - (a.rating ?? 0) : 0) || doctorName(a).localeCompare(doctorName(b)))
  const cities = [...new Set(all.data?.map((d) => d.city))].sort()
  const clear = () => { setName(''); setParams({}, { replace: true }) }
  const stats = [[Stethoscope, all.data?.length, 'doctors.statDoctors'], [LayoutGrid, all.data && new Set(all.data.map((d) => d.specialization)).size, 'doctors.statSpecialties'], [CalendarClock, upcoming.length, 'doctors.statUpcoming']] as const

  return (
    <>
      <Hero title={me.data ? t('doctors.hello', { name: me.data.firstName }) : t('doctors.title')} text={t('doctors.sub')}
        side={next && (
          <Link to="/appointments" state={{ tab: next.status.toLowerCase() }} className="lift flex w-full items-center gap-4 rounded-3xl bg-white p-4 text-ink lg:w-80">
            <DateBlock date={next.date} />
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-brand-dark">{t('doctors.next')}</span>
              <span className="block truncate font-bold">{t('doctor.name', { name: next.doctorName })}</span>
              <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-soft"><span>{whenText(t, next.date)} · <bdi>{formatTime(next.time)}</bdi></span><StatusBadge status={next.status} /></span>
            </span>
          </Link>
        )}>
        <label className="relative mt-6 block max-w-2xl">
          <span className="sr-only">{t('doctors.searchLabel')}</span>
          <Search className="absolute start-4 top-1/2 size-5 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input type="search" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('doctors.searchLabel')} className="min-h-14 w-full rounded-2xl bg-white ps-12 pe-4 text-base text-ink focus-visible:outline-sun" />
        </label>
        <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
          {stats.map(([Icon, n, key]) => <li key={key} className="flex items-center gap-2.5"><Icon className="size-5 text-sun" aria-hidden /><b className="text-lg">{n ?? '–'}</b><span className="text-sm text-white/80">{t(key)}</span></li>)}
        </ul>
      </Hero>

      <h2 className="mt-9 mb-4 text-lg font-bold">{t('doctors.specialties')}</h2>
      <ul className="no-bar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 py-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
        {categories.data?.map((c) => {
          const { Icon, tint, ink } = lookOf(c.name)
          const on = get('specialty') === c.name
          return (
            <li key={c.id} className="w-36 shrink-0 snap-start sm:w-auto">
              <button type="button" aria-pressed={on} onClick={() => set('specialty', on ? '' : c.name)}
                className={`lift flex h-full w-full flex-col items-start gap-3 rounded-card p-4 text-start ring-1 ${on ? 'bg-ink text-white ring-ink' : 'bg-white ring-line'}`}>
                <span className="grid size-12 place-items-center rounded-2xl" style={{ background: tint, color: ink }}><Icon className="size-6" aria-hidden /></span>
                <span><span className="block text-sm leading-snug font-bold">{label(t, 'specialty', c.name)}</span>
                  <span className={`text-xs ${on ? 'text-white/80' : 'text-ink-soft'}`}>{t('doctors.count', { count: all.data?.filter((d) => d.specialization === c.name).length ?? 0 })}</span></span>
              </button>
            </li>
          )
        })}
      </ul>

      <h2 className="mt-9 mb-4 text-lg font-bold">{t('doctors.available')}</h2>
      <div className="grid grid-cols-2 gap-3 rounded-card bg-white p-4 ring-1 ring-line lg:grid-cols-4" role="group" aria-label={t('doctors.filters')}>
        <Select label={t('field.specialty')} value={get('specialty')} onChange={(e) => set('specialty', e.target.value)}>
          <option value="">{t('common.all')}</option>
          {categories.data?.map((c) => <option key={c.id} value={c.name}>{label(t, 'specialty', c.name)}</option>)}
        </Select>
        <Select label={t('field.city')} value={get('city')} onChange={(e) => set('city', e.target.value)}>
          <option value="">{t('common.all')}</option>
          {cities.map((c) => <option key={c} value={c}>{label(t, 'place', c)}</option>)}
        </Select>
        <Select label={t('field.gender')} value={get('gender')} onChange={(e) => set('gender', e.target.value)}>
          <option value="">{t('common.all')}</option>
          {['Female', 'Male'].map((g) => <option key={g} value={g}>{label(t, 'gender', g)}</option>)}
        </Select>
        <Select label={t('doctors.sort')} value={sort} onChange={(e) => set('sort', e.target.value === 'name' ? 'name' : '')}>
          <option value="rating">{t('doctors.sortRating')}</option>
          <option value="name">{t('doctors.sortName')}</option>
        </Select>
      </div>
      <div className="mt-5">
        {view.isPending ? <Loading /> : view.isError ? <LoadError error={view.error} retry={() => void view.refetch()} />
          : shown.length === 0 ? <Empty title={t('doctors.none')} text={filtered ? t('doctors.noneFiltered') : undefined} action={filtered && <Button variant="quiet" onClick={clear}>{t('doctors.clear')}</Button>} />
          : <>
              <div className="mb-3 flex min-h-11 items-center justify-between gap-3">
                <p role="status" className="text-sm text-ink-soft">{t('doctors.count', { count: shown.length })}</p>
                {filtered && <button type="button" onClick={clear} className="min-h-11 px-2 text-sm font-semibold text-brand hover:underline">{t('doctors.clear')}</button>}
              </div>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((d) => <li key={d.id} className="grid"><DoctorCard doctor={d} /></li>)}</ul>
            </>}
      </div>
    </>
  )
}
