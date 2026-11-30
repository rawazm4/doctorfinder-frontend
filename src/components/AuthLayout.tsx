import { CalendarCheck, CheckCircle2, HeartPulse, MapPin, Star, Stethoscope } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Brand } from './Brand'
import { LanguageSwitch } from './LanguageSwitch'

export function AuthLayout({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  const { t } = useTranslation()
  const points = [[Stethoscope, 'search'], [CalendarCheck, 'book'], [MapPin, 'near']] as const
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink gap-8 p-12 text-white lg:flex">
        <Brand light />
        <div className="relative z-10">
          <p className="max-w-md text-4xl leading-tight font-extrabold">{t('welcome.title')}</p>
          <ul className="mt-9 space-y-4">
            {points.map(([Icon, key]) => (
              <li key={key} className="flex items-center gap-3 text-white/85"><span className="grid size-10 place-items-center rounded-xl bg-white/10"><Icon className="size-5 text-sun" aria-hidden /></span>{t(`welcome.${key}`)}</li>
            ))}
          </ul>
        </div>
        {/* Decorative preview of the product */}
        <div aria-hidden className="relative z-10 w-full max-w-sm">
          <div className="rise rounded-3xl bg-white p-4 text-ink">
            <div className="flex items-center gap-3"><span className="grid size-14 place-items-center rounded-2xl" style={{ background: '#fde4e1', color: '#a02c24' }}><HeartPulse className="size-7" /></span>
              <div className="flex-1 space-y-2"><span className="block h-3 w-3/4 rounded-full bg-ink/80" /><span className="block h-2.5 w-1/2 rounded-full bg-line" /></div>
              <span className="flex">{[1, 2, 3, 4, 5].map((n) => <Star key={n} className="size-3.5 fill-sun text-sun" />)}</span></div>
            <div className="mt-4 grid grid-cols-5 gap-2">{[12, 13, 14, 15, 16].map((n) => <span key={n} className={`grid h-11 place-items-center rounded-xl text-sm font-bold ${n === 14 ? 'bg-brand text-white' : 'bg-mist'}`}>{n}</span>)}</div>
          </div>
          <div className="rise -mt-3 ms-auto flex w-fit items-center gap-2.5 rounded-2xl bg-sun px-4 py-3 text-sm font-bold text-ink"><CheckCircle2 className="size-5" />{t('status.approved')}</div>
        </div>
        <div className="dots absolute inset-0 text-white/[0.07]" aria-hidden />
        <svg aria-hidden viewBox="0 0 400 400" className="pointer-events-none absolute -end-28 -top-32 size-[28rem] text-brand/40">
          {[190, 145, 100, 55].map((r) => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeWidth="2" />)}
        </svg>
      </aside>
      <main className="flex flex-col px-5 py-4 sm:px-10">
        <div className="flex items-center justify-between"><span className="lg:invisible"><Brand /></span><LanguageSwitch /></div>
        <div className="mx-auto my-auto w-full max-w-md py-8">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
          {text && <p className="mt-2 text-ink-soft">{text}</p>}
          <div className="mt-7 rounded-[1.75rem] bg-white p-5 ring-1 ring-line sm:p-7">{children}</div>
        </div>
      </main>
    </div>
  )
}
