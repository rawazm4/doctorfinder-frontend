import { Apple, Baby, Bone, Brain, Eye, Flower2, HeartPulse, MessageCircleHeart, Stethoscope, Sun, Wind, type LucideIcon } from 'lucide-react'

export interface SpecialtyLook { Icon: LucideIcon; tint: string; ink: string }

/** Every specialty keeps its own icon and color everywhere on the site. */
const LOOKS: Record<string, SpecialtyLook> = {
  Cardiology: { Icon: HeartPulse, tint: '#fde4e1', ink: '#a02c24' },
  Orthopedics: { Icon: Bone, tint: '#e4ecef', ink: '#36545f' },
  Neurology: { Icon: Brain, tint: '#ece6fa', ink: '#56399c' },
  Gastroenterology: { Icon: Apple, tint: '#fdebd8', ink: '#8c470a' },
  'Obstetrics & Gynecology': { Icon: Flower2, tint: '#fbe3ef', ink: '#97225e' },
  Ophthalmology: { Icon: Eye, tint: '#dff0fb', ink: '#125884' },
  Dermatology: { Icon: Sun, tint: '#fdf1d6', ink: '#764c00' },
  Pediatrics: { Icon: Baby, tint: '#e0f3e4', ink: '#206636' },
  Pulmonology: { Icon: Wind, tint: '#dbf2f3', ink: '#0c5f69' },
  Psychiatry: { Icon: MessageCircleHeart, tint: '#e5e8fb', ink: '#384598' },
}
export const lookOf = (specialty: string): SpecialtyLook => LOOKS[specialty] ?? { Icon: Stethoscope, tint: '#dff1ee', ink: '#095f58' }
