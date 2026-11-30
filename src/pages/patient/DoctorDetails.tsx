import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CalendarCheck, Clock, MapPin, Phone, Star, Timer } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { appointments, doctors } from '../../api'
import type { Doctor } from '../../api/types'
import { SpecialtyChip, Stars } from '../../components/Bits'
import { DoctorCard, doctorName } from '../../components/DoctorCard'
import { FavoriteButton } from '../../components/FavoriteButton'
import { Hours, Joined } from '../../components/Text'
import { Avatar, Button, Card, Empty, ErrorNotice, Input, LoadError, Loading, Textarea } from '../../components/ui'
import { formatDate, isoDate, label, nextDays, timeSlots, weekdayOf } from '../../lib/format'
import { lookOf } from '../../lib/specialty'

export function DoctorDetails() {
  const { t } = useTranslation()
  const id = Number(useParams().id)
  const all = useQuery({ queryKey: ['doctors'], queryFn: doctors.all })
  if (all.isPending) return <Loading />
  if (all.isError) return <LoadError error={all.error} retry={() => void all.refetch()} />
  const d = all.data.find((x) => x.id === id)
  const back = <Link to="/doctors" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />{t('nav.doctors')}</Link>
  if (!d) return <>{back}<Empty title={t('doctor.missing')} /></>

  const name = doctorName(d)
  const { Icon, tint, ink } = lookOf(d.specialization)
  const similar = all.data.filter((x) => x.specialization === d.specialization && x.id !== d.id).slice(0, 2)
  const box = d.latitude !== null && d.longitude !== null ? { la: d.latitude, lo: d.longitude } : null
  const facts: [typeof Star, string, ReactNode][] = [
    [Star, 'doctor.rating', d.rating === null ? '–' : t('doctor.outOf', { value: d.rating })],
    [Timer, 'doctor.visit', t('doctor.visitValue')],
    [Clock, 'doctor.hours', <Hours value={d.clinicHours} />],
    [MapPin, 'field.city', label(t, 'place', d.city)],
  ]
  return (
    <>
      {back}
      <div className="mt-2 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="min-w-0 space-y-5">
          <section className="overflow-hidden rounded-card bg-white ring-1 ring-line">
            <div className="relative h-32 overflow-hidden sm:h-40" style={{ background: tint, color: ink }}>
              <div className="dots absolute inset-0 opacity-20" aria-hidden />
              <Icon className="absolute -bottom-10 end-4 size-48 opacity-15" strokeWidth={1.25} aria-hidden />
            </div>
            <div className="px-5 pb-6 sm:px-7">
              <div className="flex items-end justify-between gap-3">
                <span className="relative -mt-14 rounded-[1.5rem] bg-white p-1.5"><Avatar name={name} src={d.user.profilePicture} size="size-24 sm:size-28 text-3xl" look={{ tint, ink }} /></span>
                <FavoriteButton id={d.id} name={name} />
              </div>
              <h1 className="mt-3 text-2xl font-extrabold break-words sm:text-3xl">{t('doctor.name', { name })}</h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2"><SpecialtyChip value={d.specialization} /><Stars value={d.rating} /></div>
              <dl className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
                {facts.map(([F, key, value]) => (
                  <div key={key} className="rounded-2xl bg-mist p-4"><F className="size-5 text-brand" aria-hidden /><dt className="mt-2 text-xs text-ink-soft">{t(key)}</dt><dd className="text-sm font-bold">{value}</dd></div>
                ))}
              </dl>
            </div>
          </section>
          <Card className="sm:p-7">
            <h2 className="mb-4 text-lg font-bold">{t('doctor.about')}</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden /><div><p className="font-semibold">{d.practiceName}</p><p className="text-sm text-ink-soft"><Joined parts={[d.practiceAddress, label(t, 'place', d.city)]} /></p></div></div>
              <div className="flex gap-3"><Phone className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden /><div><p className="text-sm text-ink-soft">{t('field.phone')}</p><a dir="ltr" className="font-semibold text-brand hover:underline" href={`tel:${d.phoneNumber}`}>{d.phoneNumber}</a></div></div>
            </div>
            {box && <>
              <iframe title={t('doctor.location')} loading="lazy" referrerPolicy="no-referrer" className="mt-5 h-60 w-full rounded-2xl bg-mist ring-1 ring-line"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${box.lo - 0.012},${box.la - 0.007},${box.lo + 0.012},${box.la + 0.007}&layer=mapnik&marker=${box.la},${box.lo}`} />
              <a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${box.la}&mlon=${box.lo}#map=16/${box.la}/${box.lo}`} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline">{t('doctor.map')}</a>
            </>}
          </Card>
          {similar.length > 0 && <>
            <h2 className="mt-9 mb-4 text-lg font-bold">{t('doctor.similar')}</h2>
            <ul className="grid gap-5 sm:grid-cols-2">{similar.map((x) => <li key={x.id} className="grid"><DoctorCard doctor={x} /></li>)}</ul>
          </>}
        </div>
        <BookingForm key={d.id} doctor={d} />
      </div>
    </>
  )
}

const Step = ({ n, title }: { n: number; title: string }) => (
  <span className="mb-3 flex items-center gap-2.5 font-bold"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand text-sm text-white" aria-hidden>{n}</span>{title}</span>
)
const PARTS = [['morning', 0, 12], ['afternoon', 12, 17], ['evening', 17, 24]] as const
const QUICK = ['checkup', 'followup', 'results', 'pain']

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
  const setDate = (date: string) => { book.reset(); setForm({ ...form, date, time: '' }) }
  const submit = (e: FormEvent) => { e.preventDefault(); setTried(true); if (!Object.values(errors).some(Boolean)) book.mutate() }
  const chip = (on: boolean) => `rounded-xl text-sm font-semibold ring-1 ring-inset transition ${on ? 'bg-brand text-white ring-brand' : 'bg-white ring-line hover:bg-brand-soft'}`
  return (
    <section className="min-w-0 overflow-hidden rounded-card bg-white ring-1 ring-line">
      <div className="bg-ink px-5 py-4 text-white"><h2 className="text-lg font-bold">{t('booking.title')}</h2><p className="mt-0.5 text-sm text-white/80">{t('booking.text')}</p></div>
      <form noValidate onSubmit={submit} className="space-y-6 p-5">
        <div>
          <Step n={1} title={t('booking.stepDate')} />
          <div className="no-bar -mx-5 flex gap-2 overflow-x-auto px-5 py-1" role="group" aria-label={t('booking.stepDate')}>
            {nextDays(14).map((day) => (
              <button key={day} type="button" aria-pressed={form.date === day} aria-label={formatDate(t, day)} onClick={() => setDate(day)} className={`flex w-[4.75rem] shrink-0 flex-col items-center px-1 py-2 ${chip(form.date === day)}`}>
                <span className="w-full truncate text-center text-[0.6875rem] font-medium">{day === today ? t('date.today') : t(`date.weekdays.${weekdayOf(day)}`)}</span><span className="text-lg leading-tight font-extrabold">{Number(day.slice(8))}</span>
              </button>
            ))}
          </div>
          <div className="mt-3"><Input type="date" min={today} label={t('booking.otherDay')} value={form.date} error={tried ? errors.date : undefined} onChange={(e) => setDate(e.target.value)} /></div>
        </div>
        <fieldset>
          <legend className="contents"><Step n={2} title={t('booking.stepTime')} /></legend>
          {!form.date ? <p className="text-sm text-ink-soft">{t('booking.pickDay')}</p> : !slots.length ? <p className="text-sm text-ink-soft">{t('booking.noTimes')}</p> : (
            <div className="space-y-3">
              {PARTS.map(([key, from, to]) => {
                const part = slots.filter((s) => Number(s.slice(0, 2)) >= from && Number(s.slice(0, 2)) < to)
                return part.length > 0 && (
                  <div key={key}><p className="mb-1.5 text-xs font-medium text-ink-soft">{t(`booking.${key}`)}</p>
                    <div className="grid grid-cols-4 gap-2">{part.map((s) => (
                      <label key={s} className={`grid min-h-10 cursor-pointer place-items-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${chip(form.time === s)}`}>
                        <input type="radio" name="time" value={s} checked={form.time === s} onChange={() => { book.reset(); setForm({ ...form, time: s }) }} className="sr-only" /><bdi>{s}</bdi>
                      </label>))}</div></div>
                )
              })}
            </div>
          )}
          {tried && errors.time && form.date && slots.length > 0 && <p className="mt-2 text-sm text-danger">{errors.time}</p>}
        </fieldset>
        <div>
          <Step n={3} title={t('booking.stepReason')} />
          <div className="mb-3 flex flex-wrap gap-2">{QUICK.map((q) => { const text = t(`booking.quick.${q}`); return <button key={q} type="button" onClick={() => setForm({ ...form, description: text })} className={`min-h-9 px-3 text-xs! ${chip(form.description === text)}`}>{text}</button> })}</div>
          <Textarea label={t('field.reason')} rows={3} maxLength={1000} value={form.description} error={tried ? errors.description : undefined} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        {form.date && form.time && !errors.date && <p className="flex items-center gap-3 rounded-2xl bg-brand-soft p-3.5 text-sm text-brand-dark"><CalendarCheck className="size-5 shrink-0" aria-hidden /><span><span className="block text-xs">{t('booking.summary')}</span><b>{formatDate(t, form.date)} · <bdi>{form.time}</bdi></b></span></p>}
        <ErrorNotice error={book.error} />
        <Button type="submit" busy={book.isPending} className="w-full">{t('booking.submit')}</Button>
      </form>
    </section>
  )
}
