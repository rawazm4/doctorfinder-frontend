import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

// Messages are translation keys; forms translate them when showing them.
export const rules = {
  any: z.string(),
  required: z.string().trim().min(1, 'form.required'),
  email: z.string().trim().min(1, 'form.required').regex(/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,6}$/i, 'errors.email'), // same rule as the backend
  newPassword: z.string().min(8, 'form.password'),
  phone: z.string().trim().regex(/^\+?[0-9 ]{7,16}$/, 'form.phone'),
  latitude: z.string().trim().refine((v) => v !== '' && Math.abs(Number(v)) <= 90, 'form.latitude'),
  longitude: z.string().trim().refine((v) => v !== '' && Math.abs(Number(v)) <= 180, 'form.longitude'),
  optionalUrl: z.string().trim().refine((v) => v === '' || (/^https?:\/\/\S+\.\S+$/.test(v) && v.length <= 255), 'form.url'),
  age: z.string().regex(/^\d{1,3}$/, 'form.age').refine((v) => Number(v) >= 1 && Number(v) <= 120, 'form.age'),
}
type StringShape = Record<string, z.ZodType<string, string>>

export function useZodForm<S extends StringShape>(
  shape: S, defaultValues: { [K in keyof S]: string }, match?: [keyof S & string, keyof S & string],
) {
  const base = z.object(shape)
  const schema = match
    ? base.refine((v) => (v as Record<string, string>)[match[0]] === (v as Record<string, string>)[match[1]], { path: [match[1]], message: 'errors.passwordMatch' })
    : base
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return useForm<{ [K in keyof S]: string }>({ resolver: zodResolver(schema as any) as any, defaultValues: defaultValues as any })
}
