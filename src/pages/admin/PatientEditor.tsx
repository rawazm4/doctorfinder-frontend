import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { admin } from '../../api'
import type { Profile } from '../../api/types'
import { Button, Card, Empty, ErrorNotice, Input, LoadError, Loading, LtrInput, Select } from '../../components/ui'
import { GENDERS, label, PROVINCES, withSaved } from '../../lib/format'
import { rules, useZodForm } from '../../lib/useForm'

export function PatientEditor() {
  const { t } = useTranslation()
  const { id } = useParams()
  const list = useQuery({ queryKey: ['manage', 'patients'], queryFn: admin.patients })
  const patient = list.data?.find((p) => String(p.id) === id)
  return (
    <>
      <Link to="/admin/patients" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />{t('nav.patients')}</Link>
      <h1 className="mt-1 mb-5 text-2xl font-extrabold">{t('admin.editPatient')}</h1>
      {list.isPending ? <Loading /> : list.isError ? <LoadError error={list.error} retry={() => void list.refetch()} />
        : patient ? <PatientForm key={patient.id} patient={patient} /> : <Empty title={t('admin.missing')} />}
    </>
  )
}

function PatientForm({ patient: p }: { patient: Profile }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const client = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useZodForm(
    { firstName: rules.required, lastName: rules.required, email: rules.email, phoneNumber: rules.phone, province: rules.required, gender: rules.required, age: rules.age },
    { firstName: p.firstName, lastName: p.lastName, email: p.email, phoneNumber: p.phoneNumber, province: p.province, gender: p.gender, age: String(p.age) })
  type Field = keyof typeof errors & Parameters<typeof register>[0]
  const f = (name: Field) => ({ error: errors[name]?.message && t(errors[name].message), ...register(name) })
  const save = useMutation({
    mutationFn: (v: Record<Field, string>) => admin.updatePatient(p.id, { ...v, age: Number(v.age), profilePicture: p.profilePicture }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['manage'] })
      navigate('/admin/patients', { state: { message: 'admin.patientSaved' } })
    },
  })
  return (
    <form noValidate className="max-w-3xl" onSubmit={handleSubmit((v) => save.mutate(v as Record<Field, string>))}>
      <Card className="space-y-5 sm:p-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('field.firstName')} {...f('firstName')} />
          <Input label={t('field.lastName')} {...f('lastName')} />
          <LtrInput type="email" autoComplete="off" label={t('field.email')} hint={t('admin.emailHint')} {...f('email')} />
          <LtrInput type="tel" label={t('field.phone')} {...f('phoneNumber')} />
          <Select label={t('field.province')} {...f('province')}>{withSaved(PROVINCES, p.province).map((v) => <option key={v} value={v}>{label(t, 'place', v)}</option>)}</Select>
          <Select label={t('field.gender')} {...f('gender')}>{withSaved(GENDERS, p.gender).map((v) => <option key={v} value={v}>{label(t, 'gender', v)}</option>)}</Select>
          <LtrInput inputMode="numeric" label={t('field.age')} {...f('age')} />
        </div>
        <ErrorNotice error={save.error} />
        <Button type="submit" busy={save.isPending}>{t('common.save')}</Button>
      </Card>
    </form>
  )
}
