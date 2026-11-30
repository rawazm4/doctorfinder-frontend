import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { auth } from '../../api'
import { AuthLayout } from '../../components/AuthLayout'
import { Button, ErrorNotice, LtrInput, Notice } from '../../components/ui'
import { rules, useZodForm } from '../../lib/useForm'

export function Verify() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const state = useLocation().state as { email?: string; notVerified?: boolean; mailFailed?: boolean } | null
  const { register, handleSubmit, trigger, getValues, formState: { errors } } = useZodForm({ email: rules.email, code: rules.required }, { email: state?.email ?? '', code: '' })
  const verify = useMutation({
    mutationFn: (v: { email: string; code: string }) => auth.verify(v.email, v.code.trim()),
    onSuccess: (_d, v) => navigate('/login', { state: { email: v.email, message: 'verify.done' } }),
  })
  const resend = useMutation({ mutationFn: (email: string) => auth.resend(email), onSuccess: () => verify.reset() })
  const untouched = !verify.error && !resend.error && !resend.isSuccess
  return (
    <AuthLayout title={t('verify.title')} text={t('verify.text')}>
      <form noValidate className="space-y-4" onSubmit={handleSubmit((v) => verify.mutate(v))}>
        {state?.mailFailed && untouched && <Notice kind="error">{t('errors.mail')}</Notice>}
        {state?.notVerified && untouched && <Notice kind="error">{t('errors.notVerified')}</Notice>}
        <ErrorNotice error={verify.error ?? resend.error} />
        {resend.isSuccess && !verify.error && <Notice kind="success">{t('verify.resent')}</Notice>}
        <LtrInput type="email" autoComplete="email" label={t('field.email')} error={errors.email && t(errors.email.message!)} {...register('email')} />
        <LtrInput inputMode="numeric" autoComplete="one-time-code" maxLength={6} label={t('field.code')} error={errors.code && t(errors.code.message!)} {...register('code')} />
        <Button type="submit" busy={verify.isPending} className="w-full">{t('verify.submit')}</Button>
        <Button variant="quiet" busy={resend.isPending} className="w-full" onClick={async () => { if (await trigger('email')) resend.mutate(getValues('email').trim()) }}>{t('verify.resend')}</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/login" className="font-semibold text-brand hover:underline">{t('common.backToLogin')}</Link></p>
    </AuthLayout>
  )
}
