import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { auth } from '../../api'
import { AuthLayout } from '../../components/AuthLayout'
import { Button, LtrInput, Notice } from '../../components/ui'
import { errorKey } from '../../lib/errors'
import { rules, useZodForm } from '../../lib/useForm'

export function Reset() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const state = useLocation().state as { email?: string } | null
  const { register, handleSubmit, formState: { errors } } = useZodForm(
    { email: rules.email, token: rules.required, password: rules.newPassword, confirmPassword: rules.required },
    { email: state?.email ?? '', token: '', password: '', confirmPassword: '' }, ['password', 'confirmPassword'])
  const err = (e?: { message?: string }) => e?.message && t(e.message)
  const reset = useMutation({
    mutationFn: (v: { email: string; token: string; password: string; confirmPassword: string }) => auth.reset({ ...v, token: v.token.trim() }),
    onSuccess: (_d, v) => navigate('/login', { state: { email: v.email, message: 'reset.done' } }),
  })
  const key = reset.error && errorKey(reset.error)
  return (
    <AuthLayout title={t('reset.title')} text={t('reset.text')}>
      <form noValidate className="space-y-4" onSubmit={handleSubmit((v) => reset.mutate(v))}>
        {key ? <Notice kind="error">{t(key === 'errors.badLogin' || key === 'errors.general' ? 'errors.resetCode' : key)}</Notice> : <Notice kind="success">{t('reset.sent')}</Notice>}
        <LtrInput type="email" autoComplete="email" label={t('field.email')} error={err(errors.email)} {...register('email')} />
        <LtrInput autoComplete="one-time-code" label={t('field.resetCode')} error={err(errors.token)} {...register('token')} />
        <LtrInput type="password" autoComplete="new-password" label={t('field.newPassword')} hint={t('form.password')} error={err(errors.password)} {...register('password')} />
        <LtrInput type="password" autoComplete="new-password" label={t('field.confirm')} error={err(errors.confirmPassword)} {...register('confirmPassword')} />
        <Button type="submit" busy={reset.isPending} className="w-full">{t('reset.submit')}</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/login" className="font-semibold text-brand hover:underline">{t('common.backToLogin')}</Link></p>
    </AuthLayout>
  )
}
