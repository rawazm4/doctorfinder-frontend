import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Clock, MapPin, Phone } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { appointments, doctors } from '../../api'
import type { Doctor } from '../../api/types'
import { doctorName, Rating } from '../../components/DoctorCard'
import { FavoriteButton } from '../../components/FavoriteButton'
import { Hours, Joined } from '../../components/Text'
import { Avatar, Button, Card, Empty, ErrorNotice, Input, LoadError, Loading, Select, Textarea } from '../../components/ui'
import { isoDate, label, timeSlots } from '../../lib/format'

export function DoctorDetails() {
  const { t } = useTranslation()
  const id = Number(useParams().id)
  const all = useQuery({ queryKey: ['doctors'], queryFn: doctors.all })
  if (all.isPending) return <Loading />
  if (all.isError) return <LoadError error={all.error} retry={() => void all.refetch()} />
  const doctor = all.data.find((d) => d.id === id)
  const back = <Link to="/doctors" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />{t('nav.doctors')}</Link>
  if (!doctor) return <>{back}<Empty title={t('doctor.missing')} /></>

  const name = doctorName(doctor)
  const hasMap = doctor.latitude !== null && doctor.longitude !== null
  return (
    <>
      {back}
      <div className="mt-2 grid items-start gap-5 lg:grid-cols-[1fr_24rem]">
        <Card className="sm:p-7">
          <div className="flex items-start gap-4">
            <Avatar name={name} src={doctor.user.profilePicture} size="size-20" />
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-extrabold break-words sm:text-2xl">{t('doctor.name', { name })}</h1>
              <p className="mb-2 font-medium text-brand-dark">{label(t, 'specialty', doctor.specialization)}</p>
              <Rating value={doctor.rating} />
            </div>
            <FavoriteButton id={doctor.id} name={name} />
          </div>
          <dl className="mt-7 space-y-5 border-t border-line pt-6">
            {([[MapPin, 'doctor.clinic', <>{doctor.practiceName}<br /><span className="text-ink-soft"><Joined parts={[doctor.practiceAddress, label(t, 'place', doctor.city)]} /></span></>],
              [Clock, 'doctor.hours', <Hours value={doctor.clinicHours} />],
              [Phone, 'field.phone', <a dir="ltr" className="text-brand hover:underline" href={`tel:${doctor.phoneNumber}`}>{doctor.phoneNumber}</a>]] as const).map(([Icon, key, value]) => (
              <div key={key} className="flex gap-3">
                <Icon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
                <div><dt className="text-sm text-ink-soft">{t(key)}</dt><dd className="font-medium">{value}</dd></div>
              </div>
            ))}
          </dl>
          {hasMap && <a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${doctor.latitude}&mlon=${doctor.longitude}#map=16/${doctor.latitude}/${doctor.longitude}`}
            className="mt-6 inline-flex min-h-11 items-center rounded-xl px-5 text-sm font-semibold ring-1 ring-line ring-inset hover:bg-brand-soft">{t('doctor.map')}</a>}
        </Card>
        <BookingForm doctor={doctor} />
      </div>
    </>
  )
}

function BookingForm({ doctor }: { doctor: Doctor }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const client = useQueryClient()
  const [form, setForm] = useState({ date: '', time: '', description: '' })
  const [tried, setTried] = useState(false)
  const today = isoDate(new Date())
  const slots = form.date ? timeSlots(form.date) : []
  const errors = {
    date: !form.date ? t('form.required') : form.date < today ? t('form.pastDate') : undefined,
    time: !slots.includes(form.time) ? t('form.required') : undefined,
    description: !form.description.trim() ? t('form.required') : undefined,
  }
  const book = useMutation({
    mutationFn: () => appointments.create({ doctorId: doctor.id, date: form.date, time: `${form.time}:00`, description: form.description.trim() }),
    onSuccess: () => { void client.invalidateQueries({ queryKey: ['appointments'] }); navigate('/appointments', { state: { booked: true } }) },
  })
  const submit = (e: FormEvent) => { e.preventDefault(); setTried(true); if (!Object.values(errors).some(Boolean)) book.mutate() }
  return (
    <Card className="lg:sticky lg:top-20">
      <h2 className="text-lg font-bold">{t('booking.title')}</h2>
      <p className="mt-1 text-sm text-ink-soft">{t('booking.text')}</p>
      <form noValidate onSubmit={submit} className="mt-5 space-y-4">
        <ErrorNotice error={book.error} />
        <Input type="date" min={today} label={t('field.date')} value={form.date} error={tried ? errors.date : undefined} onChange={(e) => setForm({ ...form, date: e.target.value, time: '' })} />
        <Select label={t('field.time')} disabled={!form.date} value={form.time} error={tried ? errors.time : undefined}
          hint={form.date && !slots.length ? t('booking.noTimes') : undefined} onChange={(e) => { book.reset(); setForm({ ...form, time: e.target.value }) }}>
          <option value="">{t('common.choose')}</option>
          {slots.map((s) => <option key={s}>{s}</option>)}
        </Select>
        <Textarea label={t('field.reason')} maxLength={1000} value={form.description} error={tried ? errors.description : undefined} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <Button type="submit" busy={book.isPending} className="w-full">{t('booking.submit')}</Button>
      </form>
    </Card>
  )
}
