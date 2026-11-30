import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { auth } from '../../api'
import { ApiError } from '../../api/client'
import { AuthLayout } from '../../components/AuthLayout'
import { Button, ErrorNotice, LtrInput } from '../../components/ui'
import { rules, useZodForm } from '../../lib/useForm'

export function Forgot() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useZodForm({ email: rules.email }, { email: '' })
  const request = useMutation({
    mutationFn: async (v: { email: string }) => {
      // Do not reveal whether an account exists for this email
      try { await auth.requestReset(v.email) } catch (e) { if (!(e instanceof ApiError && /user not found/i.test(e.message))) throw e }
    },
    onSuccess: (_d, v) => navigate('/reset', { state: { email: v.email } }),
  })
  return (
    <AuthLayout title={t('forgot.title')} text={t('forgot.text')}>
      <form noValidate className="space-y-4" onSubmit={handleSubmit((v) => request.mutate(v))}>
        <ErrorNotice error={request.error} />
        <LtrInput type="email" autoComplete="email" label={t('field.email')} error={errors.email && t(errors.email.message!)} {...register('email')} />
        <Button type="submit" busy={request.isPending} className="w-full">{t('forgot.submit')}</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/login" className="font-semibold text-brand hover:underline">{t('common.backToLogin')}</Link></p>
    </AuthLayout>
  )
}
