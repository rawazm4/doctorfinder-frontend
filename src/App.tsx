import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import type { Role } from './api/types'
import { homeFor, useSession } from './auth/useSession'
import { Layout } from './components/Layout'
import { Empty } from './components/ui'
import { Forgot } from './pages/auth/Forgot'
import { Login } from './pages/auth/Login'
import { Reset } from './pages/auth/Reset'
import { Signup } from './pages/auth/Signup'
import { Verify } from './pages/auth/Verify'
import { AdminAppointments } from './pages/admin/AdminAppointments'
import { AdminDoctors } from './pages/admin/AdminDoctors'
import { AdminPatients } from './pages/admin/AdminPatients'
import { Dashboard } from './pages/admin/Dashboard'
import { DoctorEditor } from './pages/admin/DoctorEditor'
import { PatientEditor } from './pages/admin/PatientEditor'
import { Account } from './pages/doctor/Account'
import { DoctorAppointments } from './pages/doctor/DoctorAppointments'
import { Today } from './pages/doctor/Today'
import { Appointments } from './pages/patient/Appointments'
import { DoctorDetails } from './pages/patient/DoctorDetails'
import { Doctors } from './pages/patient/Doctors'
import { Favorites } from './pages/patient/Favorites'
import { Profile } from './pages/patient/Profile'

const areaOf = (path: string): Role => (/^\/admin(\/|$)/.test(path) ? 'ADMIN' : /^\/doctor(\/|$)/.test(path) ? 'DOCTOR' : 'PATIENT')

function Guest() {
  const { loggedIn, role } = useSession()
  const from = (useLocation().state as { from?: string } | null)?.from
  if (!loggedIn || !role) return <Outlet />
  return <Navigate to={from && areaOf(from) === role ? from : homeFor(role)} replace />
}
function Only({ role: needed }: { role: Role }) {
  const { loggedIn, role } = useSession()
  const location = useLocation()
  if (!loggedIn || !role) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return role === needed ? <Outlet /> : <Navigate to={homeFor(role)} replace />
}
function NotFound() {
  const { t } = useTranslation()
  return <main className="p-6"><Empty title={t('notFound')} action={<a className="font-semibold text-brand underline" href="/">{t('nav.home')}</a>} /></main>
}
function Home() {
  const { loggedIn, role } = useSession()
  return <Navigate to={loggedIn ? homeFor(role) : '/login'} replace />
}

export function App() {
  const { email } = useSession()
  const client = useQueryClient()
  const last = useRef(email)
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname]) // new pages start at the top
  // Never show one person's saved data to the next person on this computer
  useEffect(() => { if (last.current !== email) { if (last.current) client.clear(); last.current = email } }, [email, client])

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<Guest />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify" element={<Verify />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/reset" element={<Reset />} />
      </Route>
      <Route element={<Only role="PATIENT" />}><Route element={<Layout />}>
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:id" element={<DoctorDetails />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/profile" element={<Profile />} />
      </Route></Route>
      <Route element={<Only role="DOCTOR" />}><Route element={<Layout />}>
        <Route path="/doctor" element={<Today />} />
        <Route path="/doctor/appointments" element={<DoctorAppointments />} />
        <Route path="/doctor/account" element={<Account />} />
      </Route></Route>
      <Route element={<Only role="ADMIN" />}><Route element={<Layout />}>
        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/doctors" element={<AdminDoctors />} />
        <Route path="/admin/doctors/new" element={<DoctorEditor />} />
        <Route path="/admin/doctors/:id" element={<DoctorEditor />} />
        <Route path="/admin/patients" element={<AdminPatients />} />
        <Route path="/admin/patients/:id" element={<PatientEditor />} />
        <Route path="/admin/appointments" element={<AdminAppointments />} />
      </Route></Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
