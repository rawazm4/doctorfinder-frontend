import { Star, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { label, weekdayOf } from '../lib/format'
import { lookOf } from '../lib/specialty'

export function SpecialtyChip({ value }: { value: string }) {
  const { t } = useTranslation()
  const { Icon, tint, ink } = lookOf(value)
  return <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: tint, color: ink }}><Icon className="size-3.5 shrink-0" aria-hidden />{label(t, 'specialty', value)}</span>
}

export function Stars({ value }: { value: number | null }) {
  const { t } = useTranslation()
  if (value === null) return null
  return (
    <span className="inline-flex items-center gap-1.5" role="img" aria-label={`${t('doctor.rating')}: ${t('doctor.outOf', { value })}`}>
      <span className="flex" aria-hidden>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`size-4 ${n <= value ? 'fill-sun text-sun' : 'fill-line text-line'}`} />)}</span>
      <span className="text-sm font-bold" aria-hidden>{value}.0</span>
    </span>
  )
}

/** Calendar-style day: weekday, day number, month. */
export function DateBlock({ date, dark }: { date: string; dark?: boolean }) {
  const { t, i18n } = useTranslation()
  const [, m, d] = date.split('-').map(Number)
  const month = t(`date.months.${m}`)
  return (
    <span className={`flex w-[4.75rem] shrink-0 flex-col items-center overflow-hidden rounded-2xl text-center ring-1 ${dark ? 'bg-white text-ink ring-white/30' : 'bg-white ring-line'}`} aria-hidden>
      <span className="w-full truncate bg-brand px-1 py-1 text-[0.6875rem] font-bold text-white">{i18n.language === 'ckb' ? month : month.slice(0, 3)}</span>
      <span className="pt-1 text-2xl leading-tight font-extrabold">{d}</span>
      <span className="w-full truncate px-1 pb-1.5 text-[0.6875rem] text-ink-soft">{t(`date.weekdays.${weekdayOf(date)}`)}</span>
    </span>
  )
}

export function StatTile({ Icon, value, text, to, tone = 'plain' }: { Icon: LucideIcon; value: ReactNode; text: string; to?: string; tone?: 'plain' | 'dark' }) {
  const dark = tone === 'dark'
  const body = <>
    <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${dark ? 'bg-sun text-ink' : 'bg-brand-soft text-brand-dark'}`}><Icon className="size-5" aria-hidden /></span>
    <span className="min-w-0"><span className="block text-2xl leading-tight font-extrabold sm:text-3xl">{value}</span><span className={`block text-xs sm:text-sm ${dark ? 'text-white/80' : 'text-ink-soft'}`}>{text}</span></span>
  </>
  const look = `flex flex-col gap-3 rounded-card p-4 sm:flex-row sm:items-center sm:p-5 ${dark ? 'bg-ink text-white' : 'bg-white ring-1 ring-line'}`
  return to ? <Link to={to} className={`lift ${look}`}>{body}</Link> : <div className={look}>{body}</div>
}

/** Horizontal bars in one color. Every value is written next to its bar. */
export function BarList({ rows, columns }: { columns?: boolean; rows: { key: string; label: string; value: number; Icon: LucideIcon; ink: string; tint: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className={columns ? 'grid gap-x-8 gap-y-3.5 sm:grid-cols-2' : 'space-y-3.5'}>
      {rows.map(({ key, label: name, value, Icon, ink, tint }) => (
        <li key={key} title={`${name}: ${value}`} className="group flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ background: tint, color: ink }}><Icon className="size-4" aria-hidden /></span>
          <span className="min-w-0 flex-1">
            <span className="flex justify-between gap-3 text-sm"><span className="truncate">{name}</span><b>{value}</b></span>
            <span className="mt-1.5 block h-2 rounded-full bg-mist" aria-hidden><span className="block h-full rounded-full bg-brand group-hover:bg-brand-dark" style={{ width: `${(value / max) * 100}%` }} /></span>
          </span>
        </li>
      ))}
    </ul>
  )
}
