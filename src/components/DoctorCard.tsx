import { CalendarPlus, Clock, MapPin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { Doctor } from '../api/types'
import { label } from '../lib/format'
import { lookOf } from '../lib/specialty'
import { SpecialtyChip, Stars } from './Bits'
import { FavoriteButton } from './FavoriteButton'
import { Hours, Joined } from './Text'
import { Avatar } from './ui'

export const doctorName = (d: Doctor) => `${d.user.firstName} ${d.user.lastName}`

export function DoctorCard({ doctor: d }: { doctor: Doctor }) {
  const { t } = useTranslation()
  const name = doctorName(d)
  const { Icon, tint, ink } = lookOf(d.specialization)
  return (
    <article className="lift rise flex flex-col overflow-hidden rounded-card bg-white ring-1 ring-line">
      <div className="relative h-20 overflow-hidden" style={{ background: tint, color: ink }}>
        <Icon className="absolute -end-3 -bottom-7 size-28 opacity-15" strokeWidth={1.5} aria-hidden />
        <span className="absolute end-2 top-2 rounded-xl bg-white"><FavoriteButton id={d.id} name={name} /></span>
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5">
        <span className="relative -mt-9 w-fit rounded-[1.25rem] bg-white p-1"><Avatar name={name} src={d.user.profilePicture} size="size-[4.25rem] text-xl" look={{ tint, ink }} /></span>
        <h2 className="mt-2 text-lg font-bold break-words">{t('doctor.name', { name })}</h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2"><SpecialtyChip value={d.specialization} /><Stars value={d.rating} /></div>
        <ul className="mt-4 mb-5 space-y-2 text-sm text-ink-soft">
          <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden /><span><Joined parts={[d.practiceName, label(t, 'place', d.city)]} /></span></li>
          <li className="flex gap-2.5"><Clock className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden /><Hours value={d.clinicHours} /></li>
        </ul>
        <Link to={`/doctors/${d.id}`} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark"><CalendarPlus className="size-4" aria-hidden />{t('doctor.book')}</Link>
      </div>
    </article>
  )
}
