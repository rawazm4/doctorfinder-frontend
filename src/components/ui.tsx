import { AlertCircle, CheckCircle2, ChevronDown, Inbox, LoaderCircle } from 'lucide-react'
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { errorText } from '../lib/errors'
import { initials } from '../lib/format'

type Variant = 'primary' | 'quiet' | 'danger'
const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  quiet: 'bg-white text-ink ring-1 ring-inset ring-line hover:bg-brand-soft',
  danger: 'bg-danger text-white hover:brightness-90',
}

export function Button({ variant = 'primary', busy, className = '', children, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; busy?: boolean }) {
  return (
    <button type="button" {...rest} disabled={busy || rest.disabled} aria-busy={busy || undefined}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition disabled:opacity-60 ${variants[variant]} ${className}`}>
      {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

const control = 'w-full min-h-11 rounded-xl bg-white px-3.5 py-2 text-base ring-1 ring-inset ring-line placeholder:text-ink-soft/70 aria-invalid:ring-danger disabled:bg-mist disabled:text-ink-soft'

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  )
}
type FieldProps = { label: string; error?: string; hint?: string }
const aria = (id: string, error?: string) => ({ id, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-error` : undefined })

export function Input({ label, error, hint, ...rest }: ComponentProps<'input'> & FieldProps) {
  const id = useId()
  return <Field id={id} label={label} error={error} hint={hint}><input maxLength={255} {...rest} {...aria(id, error)} className={control} /></Field>
}
/** Emails, phone numbers, codes and passwords read left to right in both languages. */
export const LtrInput = (props: ComponentProps<typeof Input>) => <Input dir="ltr" {...props} />

export function Select({ label, error, hint, children, ...rest }: ComponentProps<'select'> & FieldProps) {
  const id = useId()
  return <Field id={id} label={label} error={error} hint={hint}><span className="relative block"><select {...rest} {...aria(id, error)} className={`${control} appearance-none pe-10`}>{children}</select><ChevronDown className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden /></span></Field>
}
export function Textarea({ label, error, hint, ...rest }: ComponentProps<'textarea'> & FieldProps) {
  const id = useId()
  return <Field id={id} label={label} error={error} hint={hint}><textarea rows={4} {...rest} {...aria(id, error)} className={control} /></Field>
}

export const PageHead = ({ title, text, action }: { title: string; text?: string; action?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div><h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>{text && <p className="mt-1 text-ink-soft">{text}</p>}</div>
    {action}
  </div>
)

export const Card = ({ className = '', children }: { className?: string; children: ReactNode }) => (
  <div className={`rounded-card bg-white p-5 shadow-[0_1px_2px_rgb(13_59_58/.05)] ring-1 ring-line ${className}`}>{children}</div>
)

export function Notice({ kind, children }: { kind: 'error' | 'success'; children: ReactNode }) {
  const Icon = kind === 'error' ? AlertCircle : CheckCircle2
  return (
    <div role={kind === 'error' ? 'alert' : 'status'}
      className={`flex gap-2.5 rounded-xl px-4 py-3 text-sm ${kind === 'error' ? 'bg-danger-soft text-danger' : 'bg-brand-soft text-brand-dark'}`}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden /><div>{children}</div>
    </div>
  )
}
export function ErrorNotice({ error }: { error: unknown }) {
  const { t } = useTranslation()
  return error ? <Notice kind="error">{errorText(t, error)}</Notice> : null
}

export function Loading() {
  const { t } = useTranslation()
  return <div role="status" className="flex items-center justify-center gap-2 py-16 text-ink-soft"><LoaderCircle className="size-5 animate-spin" aria-hidden />{t('common.loading')}</div>
}
export function LoadError({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useTranslation()
  return <div className="mx-auto max-w-md space-y-3 py-10 text-center"><ErrorNotice error={error} /><Button variant="quiet" onClick={retry}>{t('common.retry')}</Button></div>
}
export const Empty = ({ title, text, action }: { title: string; text?: string; action?: ReactNode }) => (
  <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-line bg-white/60 px-6 py-12 text-center">
    <span className="mb-1 grid size-16 place-items-center rounded-full bg-brand-soft"><Inbox className="size-7 text-brand" aria-hidden /></span>
    <h2 className="font-semibold">{title}</h2>
    {text && <p className="max-w-sm text-sm text-ink-soft">{text}</p>}
    {action && <div className="mt-3">{action}</div>}
  </div>
)

export function Avatar({ name, src, size = 'size-14', look }: { name: string; src?: string | null; size?: string; look?: { tint: string; ink: string } }) {
  return (
    <span style={look && { background: look.tint, color: look.ink }} className={`relative grid ${size} shrink-0 place-items-center overflow-hidden rounded-2xl bg-brand-soft font-bold text-brand-dark`}>
      <span aria-hidden>{initials(name)}</span>
      {src && /^https?:\/\//.test(src) && (
        <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 size-full object-cover"
          onError={(e) => { e.currentTarget.style.display = 'none' }} />
      )}
    </span>
  )
}

export function Dialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const d = ref.current
    if (open && !d?.open) d?.showModal()
    if (!open && d?.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card bg-white p-0 text-ink backdrop:bg-ink/50">
      <div className="p-6"><h2 id={titleId} className="mb-3 text-lg font-bold">{title}</h2>{open && children}</div>
    </dialog>
  )
}
