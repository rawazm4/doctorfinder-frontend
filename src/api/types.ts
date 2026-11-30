export type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN'

export interface Tokens { access: string; refresh: string }

export interface Doctor {
  id: number
  specialization: string
  practiceName: string
  practiceAddress: string
  city: string
  rating: number | null
  clinicHours: string
  phoneNumber: string
  latitude: number | null
  longitude: number | null
  banner: string | null
  age: number | null
  gender: string | null
  user: { id: number; email: string; firstName: string; lastName: string; profilePicture: string | null }
}

export interface DoctorSearch { name?: string; specialization?: string; city?: string; gender?: string }

export interface Category { id: number; name: string; icon: string; color: string }

export type AppointmentStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED'

export interface Appointment {
  id: number
  date: string
  time: string
  description: string
  status: AppointmentStatus
  confirmationTime: string | null
  rejectionReason: string | null
  doctorName: string
  doctorSpecialization: string
  doctorEmail: string | null
  patientName: string
  patientEmail: string | null
  doctorPhoneNumber: string | null
  patientPhoneNumber: string | null
}

export interface Favorite { id: number; userId: number; doctorId: number; doctorName: string; specialty: string; practiceName: string }

export interface Profile {
  id: number
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  province: string
  age: number
  gender: string
  profilePicture: string | null
}

export interface AdminDoctor extends Omit<Doctor, 'gender' | 'user'> {
  user: Doctor['user'] & { enabled: boolean; locked: boolean; gender: string; province: string }
}

/** Sent when adding or editing a doctor. Password is only used when adding. */
export interface DoctorInput {
  id?: number; password?: string
  firstName: string; lastName: string; email: string; phoneNumber: string
  gender: string; age: number; province: string
  specialization: string; practiceName: string; practiceAddress: string; city: string
  clinicHours: string; rating: number; latitude: number; longitude: number
  profilePicture: string | null; banner: string | null
}

export interface SignupInput {
  firstName: string; lastName: string; email: string; password: string
  phoneNumber: string; province: string; gender: string; age: number
}
