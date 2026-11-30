import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { auth } from '../../api'
import { AuthLayout } from '../../components/AuthLayout'
import { Button, ErrorNotice, LtrInput, Notice } from '../../components/ui'
import { errorKey } from '../../lib/errors'
import { rules, useZodForm } from '../../lib/useForm'

export function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const state = useLocation().state as { email?: string; message?: string } | null
  const { register, handleSubmit, formState: { errors } } = useZodForm({ email: rules.email, password: rules.required }, { email: state?.email ?? '', password: '' })
  const login = useMutation({
    mutationFn: (v: { email: string; password: string }) => auth.login(v.email, v.password),
    onError: (e, v) => { if (errorKey(e) === 'errors.notVerified') navigate('/verify', { state: { email: v.email, notVerified: true } }) },
  })
  return (
    <AuthLayout title={t('login.title')} text={t('login.text')}>
      <form noValidate className="space-y-4" onSubmit={handleSubmit((v) => login.mutate(v))}>
        {state?.message && !login.error && <Notice kind="success">{t(state.message)}</Notice>}
        <ErrorNotice error={login.error} />
        <LtrInput type="email" autoComplete="email" label={t('field.email')} error={errors.email && t(errors.email.message!)} {...register('email')} />
        <LtrInput type="password" autoComplete="current-password" label={t('field.password')} error={errors.password && t(errors.password.message!)} {...register('password')} />
        <div className="text-end"><Link to="/forgot" className="text-sm font-semibold text-brand hover:underline">{t('login.forgot')}</Link></div>
        <Button type="submit" busy={login.isPending} className="w-full">{t('login.submit')}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-soft">{t('login.noAccount')} <Link to="/signup" className="font-semibold text-brand hover:underline">{t('signup.submit')}</Link></p>
    </AuthLayout>
  )
}
