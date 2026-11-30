import { CalendarCheck, MapPin, Stethoscope } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Brand } from './Brand'
import { LanguageSwitch } from './LanguageSwitch'

export function AuthLayout({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  const { t } = useTranslation()
  const points = [[Stethoscope, 'search'], [CalendarCheck, 'book'], [MapPin, 'near']] as const
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex">
        <Brand light />
        <div className="relative z-10">
          <p className="max-w-md text-4xl leading-tight font-extrabold">{t('welcome.title')}</p>
          <ul className="mt-9 space-y-4">
            {points.map(([Icon, key]) => (
              <li key={key} className="flex items-center gap-3 text-white/85"><Icon className="size-5 text-sun" aria-hidden />{t(`welcome.${key}`)}</li>
            ))}
          </ul>
        </div>
        <span />
        <svg aria-hidden viewBox="0 0 400 400" className="pointer-events-none absolute -end-28 -bottom-28 size-[30rem] text-brand/40">
          {[190, 145, 100, 55].map((r) => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeWidth="2" />)}
          <circle cx="200" cy="200" r="22" className="fill-sun" />
        </svg>
      </aside>
      <main className="flex flex-col px-5 py-4 sm:px-10">
        <div className="flex items-center justify-between"><span className="lg:invisible"><Brand /></span><LanguageSwitch /></div>
        <div className="mx-auto my-auto w-full max-w-md py-8">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
          {text && <p className="mt-2 text-ink-soft">{text}</p>}
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  )
}
