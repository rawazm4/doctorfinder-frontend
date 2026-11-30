import { Clock, MapPin, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { Doctor } from '../api/types'
import { label } from '../lib/format'
import { FavoriteButton } from './FavoriteButton'
import { Hours, Joined } from './Text'
import { Avatar, Card } from './ui'

export const doctorName = (d: Doctor) => `${d.user.firstName} ${d.user.lastName}`

export function Rating({ value }: { value: number | null }) {
  const { t } = useTranslation()
  if (value === null) return null
  return <span className="inline-flex items-center gap-1 rounded-lg bg-sun-soft px-2 py-0.5 text-sm font-semibold text-sun-ink"><Star className="size-3.5 fill-current" aria-hidden /><span className="sr-only">{t('doctor.rating')}</span>{value}</span>
}

export function DoctorCard({ doctor: d }: { doctor: Doctor }) {
  const { t } = useTranslation()
  const name = doctorName(d)
  return (
    <Card className="flex flex-col">
      <div className="flex items-start gap-3">
        <Avatar name={name} src={d.user.profilePicture} />
        <div className="min-w-0 flex-1">
          <h2 className="font-bold break-words">{t('doctor.name', { name })}</h2>
          <p className="text-sm font-medium text-brand-dark">{label(t, 'specialty', d.specialization)}</p>
        </div>
        <FavoriteButton id={d.id} name={name} />
      </div>
      <ul className="mt-4 mb-5 space-y-1.5 text-sm text-ink-soft">
        <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /><span><Joined parts={[d.practiceName, label(t, 'place', d.city)]} /></span></li>
        <li className="flex gap-2"><Clock className="mt-0.5 size-4 shrink-0" aria-hidden /><Hours value={d.clinicHours} /></li>
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3">
        <Rating value={d.rating} />
        <Link to={`/doctors/${d.id}`} className="ms-auto inline-flex min-h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark">{t('doctor.book')}</Link>
      </div>
    </Card>
  )
}
