import type { TFunction } from 'i18next'

const pad = (n: number) => String(n).padStart(2, '0')
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Browsers do not reliably support Sorani dates, so month names come from the translations. */
export function formatDate(t: TFunction, date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return t('date.format', { day: d, month: t(`date.months.${m}`), year: y })
}
export const formatTime = (time: string) => time.slice(0, 5)

/** 30-minute start times from 08:00 to 20:30, leaving out times already past today. */
export function timeSlots(date: string, now = new Date()) {
  const nowMinutes = date === isoDate(now) ? now.getHours() * 60 + now.getMinutes() : -1
  const slots: string[] = []
  for (let m = 8 * 60; m <= 20 * 60 + 30; m += 30) if (m > nowMinutes) slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`)
  return slots
}

export const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map((p) => [...p][0]).join('').toUpperCase()

/** Saved in English; shown translated. Unknown values are shown as they are. */
export const label = (t: TFunction, group: 'specialty' | 'place' | 'gender', value: string | null) =>
  value ? t(`${group}.${value}`, { defaultValue: value }) : ''

export const CITIES = ['Erbil', 'Sulaymaniyah', 'Duhok', 'Halabja', 'Kirkuk', 'Zakho', 'Soran', 'Ranya', 'Kalar', 'Mosul', 'Baghdad']
export const GENDERS = ['Female', 'Male']
/** Adds the saved value when it is not one of the usual choices, so editing never loses it. */
export const withSaved = (list: string[], saved?: string | null) => (saved && !list.includes(saved) ? [saved, ...list] : list)

export const PROVINCES = ['Hawler', 'Sulaymaniyah', 'Duhok', 'Halabja', 'Kirkuk', 'Nineveh', 'Baghdad', 'Other']
