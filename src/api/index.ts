import { authed, open, toTokens } from './client'
import { setTokens } from './session'
import type { AdminDoctor, Appointment, Category, Doctor, DoctorInput, DoctorSearch, Favorite, Profile, SignupInput } from './types'

export const auth = {
  login: async (email: string, password: string) =>
    setTokens(toTokens(await open('POST', '/auth/login', { email, password }))),
  signup: (input: SignupInput) => open('POST', '/auth/signup', input),
  verify: (email: string, verificationCode: string) => open('POST', '/auth/verify-user', { email, verificationCode }),
  resend: (email: string) => open('POST', '/auth/resend-verification-code', { email }),
  requestReset: (email: string) => open('POST', `/auth/request-password-reset?email=${encodeURIComponent(email)}`),
  reset: (input: { email: string; token: string; password: string; confirmPassword: string }) =>
    open('POST', '/auth/password-reset', input),
  changePassword: (input: { oldPassword: string; newPassword: string; confirmPassword: string }) =>
    authed('POST', '/auth/change-password', input),
}

export const doctors = {
  all: () => authed<Doctor[]>('GET', '/doctors/get-doctors-patient'),
  search: (criteria: DoctorSearch) => authed<Doctor[]>('POST', '/doctors/search', criteria),
  categories: () => authed<Category[]>('GET', '/api/categories'),
}

export const appointments = {
  create: (input: { doctorId: number; date: string; time: string; description: string }) =>
    authed<Appointment>('POST', '/appointments/create-appointment', input),
  mine: (status: 'pending' | 'approved' | 'rejected') =>
    authed<Appointment[]>('GET', `/appointments/patient/${status}-appointments`),
  cancel: (id: number) => authed<Appointment>('PUT', `/appointments/cancel-appointment/${id}`),
}

/** Status and time changes, for doctors (their own) and admins (any). */
export const manage = {
  mine: (status: 'pending' | 'approved' | 'rejected') =>
    authed<Appointment[]>('GET', `/appointments/doctor/${status}-appointments`),
  approve: (id: number) => authed<Appointment>('PUT', '/appointments/update-appointment-status', { appointmentId: id, status: 'APPROVED' }),
  reject: (id: number, rejectionReason: string | null) =>
    authed<Appointment>('PUT', '/appointments/update-appointment-status', { appointmentId: id, status: 'REJECTED', rejectionReason }),
  reschedule: (id: number, date: string, time: string) =>
    authed<Appointment>('PUT', '/appointments/update-appointment-date-and-time', { appointmentId: id, date, time }),
}

export const admin = {
  doctors: () => authed<AdminDoctor[]>('GET', '/admin/get-doctors-admin'),
  addDoctor: (input: DoctorInput) => authed('POST', '/admin/signup-doctor', input),
  updateDoctor: (input: DoctorInput) => authed('PUT', '/admin/update-doctor-profile', input),
  deleteDoctor: (id: number) => authed('DELETE', `/admin/delete-doctor-account/${id}`),
  patients: () => authed<Profile[]>('GET', '/patients/get-all-patients'),
  updatePatient: (id: number, input: Omit<Profile, 'id'>) => authed('PUT', `/admin/update-patient-profile/${id}`, input),
  deletePatient: (id: number) => authed('DELETE', `/admin/delete-patient-account/${id}`),
  appointments: () => authed<Appointment[]>('GET', '/appointments/admin/all-appointments'),
  deleteAppointment: (id: number) => authed('DELETE', `/appointments/admin/delete-appointment/${id}`),
}

export const favorites = {
  all: () => authed<Favorite[]>('GET', '/api/favorites'),
  add: (doctorId: number) => authed('POST', `/api/favorites/${doctorId}`),
  remove: (doctorId: number) => authed('DELETE', `/api/favorites/${doctorId}`),
}

export const profile = {
  get: () => authed<Profile>('GET', '/patients/patient-profile'),
  update: (input: Omit<Profile, 'id'>) => authed('PUT', '/patients/update-patient-profile', input),
}
