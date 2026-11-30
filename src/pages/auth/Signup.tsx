import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { auth } from '../../api'
import { AuthLayout } from '../../components/AuthLayout'
import { Button, ErrorNotice, Input, LtrInput, Select } from '../../components/ui'
import { errorKey } from '../../lib/errors'
import { label, PROVINCES } from '../../lib/format'
import { rules, useZodForm } from '../../lib/useForm'

export function Signup() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useZodForm(
    { firstName: rules.required, lastName: rules.required, email: rules.email, phoneNumber: rules.phone, province: rules.required, gender: rules.required, age: rules.age, password: rules.newPassword, confirm: rules.required },
    { firstName: '', lastName: '', email: '', phoneNumber: '', province: '', gender: '', age: '', password: '', confirm: '' },
    ['password', 'confirm'],
  )
  const err = (e?: { message?: string }) => e?.message && t(e.message)
  const signup = useMutation({
    mutationFn: ({ confirm: _, age, ...v }: { firstName: string; lastName: string; email: string; phoneNumber: string; province: string; gender: string; age: string; password: string; confirm: string }) =>
      auth.signup({ ...v, age: Number(age) }),
    onSuccess: (_d, v) => navigate('/verify', { state: { email: v.email } }),
    // The account is saved even when the email cannot be sent, so continue to "send again"
    onError: (e, v) => { if (errorKey(e) === 'errors.mail') navigate('/verify', { state: { email: v.email, mailFailed: true } }) },
  })
  return (
    <AuthLayout title={t('signup.title')} text={t('signup.text')}>
      <form noValidate className="space-y-4" onSubmit={handleSubmit((v) => signup.mutate(v))}>
        <ErrorNotice error={signup.error} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input autoComplete="given-name" label={t('field.firstName')} error={err(errors.firstName)} {...register('firstName')} />
          <Input autoComplete="family-name" label={t('field.lastName')} error={err(errors.lastName)} {...register('lastName')} />
        </div>
        <LtrInput type="email" autoComplete="email" label={t('field.email')} error={err(errors.email)} {...register('email')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <LtrInput type="tel" autoComplete="tel" placeholder="0750 123 4567" label={t('field.phone')} error={err(errors.phoneNumber)} {...register('phoneNumber')} />
          <Select label={t('field.province')} error={err(errors.province)} {...register('province')}>
            <option value="">{t('common.choose')}</option>
            {PROVINCES.map((p) => <option key={p} value={p}>{label(t, 'place', p)}</option>)}
          </Select>
          <Select label={t('field.gender')} error={err(errors.gender)} {...register('gender')}>
            <option value="">{t('common.choose')}</option>
            {['Female', 'Male'].map((g) => <option key={g} value={g}>{label(t, 'gender', g)}</option>)}
          </Select>
          <LtrInput inputMode="numeric" label={t('field.age')} error={err(errors.age)} {...register('age')} />
          <LtrInput type="password" autoComplete="new-password" label={t('field.password')} hint={t('form.password')} error={err(errors.password)} {...register('password')} />
          <LtrInput type="password" autoComplete="new-password" label={t('field.confirm')} error={err(errors.confirm)} {...register('confirm')} />
        </div>
        <Button type="submit" busy={signup.isPending} className="w-full">{t('signup.submit')}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-soft">{t('signup.haveAccount')} <Link to="/login" className="font-semibold text-brand hover:underline">{t('login.submit')}</Link></p>
    </AuthLayout>
  )
}
