import { useQueryClient } from '@tanstack/react-query'
import { CalendarDays, CalendarCheck, Heart, LayoutDashboard, LogOut, Search, Stethoscope, UserRound, UsersRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router-dom'
import { logout } from '../api/client'
import { useSession } from '../auth/useSession'
import { Brand } from './Brand'
import { LanguageSwitch } from './LanguageSwitch'
import { Avatar } from './ui'

const patientLinks = [['/doctors', Search, 'nav.doctors'], ['/appointments', CalendarDays, 'nav.appointments'], ['/favorites', Heart, 'nav.favorites'], ['/profile', UserRound, 'nav.profile']] as const

const adminLinks = [['/admin', LayoutDashboard, 'nav.dashboard'], ['/admin/doctors', Stethoscope, 'nav.adminDoctors'], ['/admin/patients', UsersRound, 'nav.patients'], ['/admin/appointments', CalendarDays, 'nav.appointments']] as const
const doctorLinks = [['/doctor', CalendarCheck, 'nav.today'], ['/doctor/appointments', CalendarDays, 'nav.appointments'], ['/doctor/account', UserRound, 'nav.account']] as const

export function Layout() {
  const { t } = useTranslation()
  const { role, email } = useSession()
  const client = useQueryClient()
  const links = role === 'PATIENT' ? patientLinks : role === 'ADMIN' ? adminLinks : role === 'DOCTOR' ? doctorLinks : []
  return (
    <div className="min-h-dvh pb-24 lg:pb-10">
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2">
          <Brand />
          <nav aria-label={t('nav.main')} className="ms-6 hidden gap-1 lg:flex">
            {links.map(([to, Icon, key]) => (
              <NavLink key={to} to={to} end={to === '/admin' || to === '/doctor'} className={({ isActive }) => `inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold ${isActive ? 'bg-brand-soft text-brand-dark' : 'text-ink-soft hover:text-ink'}`}>
                <Icon className="size-4" aria-hidden />{t(key)}
              </NavLink>
            ))}
          </nav>
          <div className="ms-auto flex items-center">
            <LanguageSwitch />
            <span className="ms-1 hidden items-center gap-2.5 rounded-2xl bg-mist py-1.5 ps-1.5 pe-4 xl:flex"><Avatar name={email} size="size-9 text-sm" /><span className="leading-tight"><span className="block max-w-40 truncate text-xs"><bdi dir="ltr">{email}</bdi></span><span className="block text-xs font-bold text-brand-dark">{role && t(`role.${role}`)}</span></span></span>
            <button type="button" aria-label={t('nav.logout')} title={t('nav.logout')} className="grid size-11 place-items-center rounded-xl hover:bg-brand-soft"
              onClick={() => { void logout(); client.clear() }}><LogOut className="size-4 rtl:-scale-x-100" aria-hidden /></button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-7"><Outlet /></main>
      <footer className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-line px-4 pt-6 text-sm text-ink-soft"><span className="flex flex-wrap items-center gap-3"><Brand />{t('footer.text')}</span><span>{t('footer.demo')}</span></footer>
      {links.length > 0 && (
        <nav aria-label={t('nav.main')} className="fixed inset-x-0 bottom-0 z-20 grid auto-cols-fr grid-flow-col border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          {links.map(([to, Icon, key]) => (
            <NavLink key={to} to={to} end={to === '/admin' || to === '/doctor'} className={({ isActive }) => `flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${isActive ? 'text-brand-dark' : 'text-ink-soft'}`}>
              <Icon className="size-5" aria-hidden />{t(key)}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  )
}
