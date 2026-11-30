import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { auth } from '../api'
import { rules, useZodForm } from '../lib/useForm'
import { Button, Card, ErrorNotice, LtrInput, Notice } from './ui'

export function PasswordForm() {
  const { t } = useTranslation()
  const { register, handleSubmit, reset, formState: { errors } } = useZodForm(
    { oldPassword: rules.required, newPassword: rules.newPassword, confirmPassword: rules.required },
    { oldPassword: '', newPassword: '', confirmPassword: '' }, ['newPassword', 'confirmPassword'])
  const err = (e?: { message?: string }) => e?.message && t(e.message)
  const change = useMutation({ mutationFn: auth.changePassword, onSuccess: () => reset() })
  return (
    <Card>
      <h2 className="mb-5 text-lg font-bold">{t('profile.password')}</h2>
      <form noValidate className="space-y-4" onSubmit={handleSubmit((v) => change.mutate(v))}>
        <ErrorNotice error={change.error} />
        {change.isSuccess && <Notice kind="success">{t('profile.passwordSaved')}</Notice>}
        <LtrInput type="password" autoComplete="current-password" label={t('field.oldPassword')} error={err(errors.oldPassword)} {...register('oldPassword')} />
        <LtrInput type="password" autoComplete="new-password" label={t('field.newPassword')} hint={t('form.password')} error={err(errors.newPassword)} {...register('newPassword')} />
        <LtrInput type="password" autoComplete="new-password" label={t('field.confirm')} error={err(errors.confirmPassword)} {...register('confirmPassword')} />
        <Button type="submit" variant="quiet" busy={change.isPending}>{t('profile.password')}</Button>
      </form>
    </Card>
  )
}
