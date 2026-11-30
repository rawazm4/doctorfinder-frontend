import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { profile } from '../../api'
import type { Profile as ProfileData } from '../../api/types'
import { PasswordForm } from '../../components/PasswordForm'
import { Button, Card, ErrorNotice, Input, LoadError, Loading, LtrInput, Notice, Select } from '../../components/ui'
import { label, PROVINCES } from '../../lib/format'
import { rules, useZodForm } from '../../lib/useForm'

export function Profile() {
  const { t } = useTranslation()
  const query = useQuery({ queryKey: ['profile'], queryFn: profile.get })
  return (
    <>
      <h1 className="mb-5 text-2xl font-extrabold">{t('nav.profile')}</h1>
      {query.isPending ? <Loading /> : query.isError ? <LoadError error={query.error} retry={() => void query.refetch()} />
        : <div className="grid items-start gap-5 lg:grid-cols-[1fr_24rem]"><Details data={query.data} /><PasswordForm /></div>}
    </>
  )
}

function Details({ data }: { data: ProfileData }) {
  const { t } = useTranslation()
  const client = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useZodForm(
    { firstName: rules.required, lastName: rules.required, phoneNumber: rules.phone, province: rules.required, gender: rules.required, age: rules.age },
    { firstName: data.firstName, lastName: data.lastName, phoneNumber: data.phoneNumber, province: data.province, gender: data.gender, age: String(data.age) })
  const err = (e?: { message?: string }) => e?.message && t(e.message)
  const save = useMutation({
    // Email stays the same: it identifies the login, so changing it would end the session unverified
    mutationFn: (v: { firstName: string; lastName: string; phoneNumber: string; province: string; gender: string; age: string }) =>
      profile.update({ ...v, age: Number(v.age), email: data.email, profilePicture: data.profilePicture }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['profile'] }),
  })
  const provinces = PROVINCES.includes(data.province) ? PROVINCES : [data.province, ...PROVINCES]
  const genders = ['Female', 'Male'].includes(data.gender) ? ['Female', 'Male'] : [data.gender, 'Female', 'Male']
  return (
    <Card className="sm:p-7">
      <h2 className="mb-5 text-lg font-bold">{t('profile.details')}</h2>
      <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit((v) => save.mutate(v))}>
        <Input autoComplete="given-name" label={t('field.firstName')} error={err(errors.firstName)} {...register('firstName')} />
        <Input autoComplete="family-name" label={t('field.lastName')} error={err(errors.lastName)} {...register('lastName')} />
        <LtrInput label={t('field.email')} value={data.email} disabled readOnly />
        <LtrInput type="tel" autoComplete="tel" label={t('field.phone')} error={err(errors.phoneNumber)} {...register('phoneNumber')} />
        <Select label={t('field.province')} error={err(errors.province)} {...register('province')}>{provinces.map((p) => <option key={p} value={p}>{label(t, 'place', p)}</option>)}</Select>
        <Select label={t('field.gender')} error={err(errors.gender)} {...register('gender')}>{genders.map((g) => <option key={g} value={g}>{label(t, 'gender', g)}</option>)}</Select>
        <LtrInput inputMode="numeric" label={t('field.age')} error={err(errors.age)} {...register('age')} />
        <div className="space-y-4 sm:col-span-2">
          <ErrorNotice error={save.error} />
          {save.isSuccess && <Notice kind="success">{t('profile.saved')}</Notice>}
          <Button type="submit" busy={save.isPending}>{t('common.save')}</Button>
        </div>
      </form>
    </Card>
  )
}
