import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { admin, doctors } from '../../api'
import type { AdminDoctor, DoctorInput } from '../../api/types'
import { Button, Card, Empty, ErrorNotice, Input, LoadError, Loading, LtrInput, Select } from '../../components/ui'
import { CITIES, GENDERS, label, PROVINCES, withSaved } from '../../lib/format'
import { rules, useZodForm } from '../../lib/useForm'



export function DoctorEditor() {
  const { t } = useTranslation()
  const { id } = useParams()
  const list = useQuery({ queryKey: ['manage', 'doctors'], queryFn: admin.doctors, enabled: !!id })
  const doctor = list.data?.find((d) => String(d.id) === id)
  return (
    <>
      <Link to="/admin/doctors" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />{t('nav.adminDoctors')}</Link>
      <h1 className="mt-1 mb-5 text-2xl font-extrabold">{t(id ? 'admin.editDoctor' : 'admin.addDoctor')}</h1>
      {!id ? <DoctorForm /> : list.isPending ? <Loading /> : list.isError ? <LoadError error={list.error} retry={() => void list.refetch()} />
        : doctor ? <DoctorForm key={doctor.id} doctor={doctor} /> : <Empty title={t('admin.missing')} />}
    </>
  )
}

function DoctorForm({ doctor: d }: { doctor?: AdminDoctor }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const client = useQueryClient()
  const categories = useQuery({ queryKey: ['categories'], queryFn: doctors.categories, staleTime: Infinity })
  const specialties = withSaved(categories.data?.map((c) => c.name) ?? [], d?.specialization)
  const { register, handleSubmit, formState: { errors } } = useZodForm({
    firstName: rules.required, lastName: rules.required, email: rules.email, password: d ? rules.any : rules.newPassword, phoneNumber: rules.phone,
    gender: rules.required, age: rules.age, province: rules.required, specialization: rules.required, practiceName: rules.required, practiceAddress: rules.required,
    city: rules.required, clinicHours: rules.required, rating: rules.required, latitude: rules.latitude, longitude: rules.longitude, profilePicture: rules.optionalUrl,
  }, {
    firstName: d?.user.firstName ?? '', lastName: d?.user.lastName ?? '', email: d?.user.email ?? '', password: '', phoneNumber: d?.phoneNumber ?? '',
    gender: d?.user.gender ?? '', age: d?.age != null ? String(d.age) : '', province: d?.user.province ?? '', specialization: d?.specialization ?? '',
    practiceName: d?.practiceName ?? '', practiceAddress: d?.practiceAddress ?? '', city: d?.city ?? '', clinicHours: d?.clinicHours ?? '',
    rating: d?.rating != null ? String(d.rating) : '', latitude: d?.latitude != null ? String(d.latitude) : '', longitude: d?.longitude != null ? String(d.longitude) : '',
    profilePicture: d?.user.profilePicture ?? '',
  })
  type Field = keyof typeof errors & Parameters<typeof register>[0]
  const f = (name: Field) => ({ error: errors[name]?.message && t(errors[name].message), ...register(name) })
  const save = useMutation({
    mutationFn: ({ password, ...v }: Record<Field, string>) => {
      const input: DoctorInput = {
        ...v, age: Number(v.age), rating: Number(v.rating), latitude: Number(v.latitude), longitude: Number(v.longitude),
        profilePicture: v.profilePicture || null, banner: d?.banner ?? null,
      }
      return d ? admin.updateDoctor({ ...input, id: d.id }) : admin.addDoctor({ ...input, password })
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['manage'] })
      navigate('/admin/doctors', { state: { message: d ? 'admin.doctorSaved' : 'admin.doctorAdded' } })
    },
  })
  const options = (values: string[], group: 'place' | 'gender' | 'specialty') => <>
    <option value="">{t('common.choose')}</option>
    {values.map((v) => <option key={v} value={v}>{label(t, group, v)}</option>)}
  </>
  const section = 'mb-4 text-lg font-bold'
  if (categories.isPending) return <Loading />
  if (categories.isError) return <LoadError error={categories.error} retry={() => void categories.refetch()} />
  return (
    <form noValidate className="max-w-3xl space-y-5" onSubmit={handleSubmit((v) => save.mutate(v as Record<Field, string>))}>
      <Card className="sm:p-7">
        <h2 className={section}>{t('admin.personal')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('field.firstName')} {...f('firstName')} />
          <Input label={t('field.lastName')} {...f('lastName')} />
          <Select label={t('field.specialty')} {...f('specialization')}>{options(specialties, 'specialty')}</Select>
          <LtrInput type="tel" placeholder="0750 123 4567" label={t('field.phone')} {...f('phoneNumber')} />
          <Select label={t('field.gender')} {...f('gender')}>{options(withSaved(GENDERS, d?.user.gender), 'gender')}</Select>
          <LtrInput inputMode="numeric" label={t('field.age')} {...f('age')} />
          <Select label={t('field.province')} {...f('province')}>{options(withSaved(PROVINCES, d?.user.province), 'place')}</Select>
          <Select label={t('field.rating')} {...f('rating')}><option value="">{t('common.choose')}</option>{['5', '4', '3', '2', '1', ...(d?.rating === 0 ? ['0'] : [])].map((n) => <option key={n}>{n}</option>)}</Select>
          <div className="sm:col-span-2"><LtrInput type="url" placeholder="https://" label={t('field.photo')} {...f('profilePicture')} /></div>
        </div>
      </Card>
      <Card className="sm:p-7">
        <h2 className={section}>{t('admin.clinic')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('field.practiceName')} {...f('practiceName')} />
          <Select label={t('field.city')} {...f('city')}>{options(withSaved(CITIES, d?.city), 'place')}</Select>
          <Input label={t('field.practiceAddress')} {...f('practiceAddress')} />
          <LtrInput label={t('field.clinicHours')} hint={t('admin.hoursHint')} {...f('clinicHours')} />
          <LtrInput inputMode="decimal" placeholder="36.1911" label={t('field.latitude')} hint={t('admin.mapHint')} {...f('latitude')} />
          <LtrInput inputMode="decimal" placeholder="44.0092" label={t('field.longitude')} {...f('longitude')} />
        </div>
      </Card>
      <Card className="sm:p-7">
        <h2 className={section}>{t('admin.login')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <LtrInput type="email" autoComplete="off" label={t('field.email')} hint={d && t('admin.emailHint')} {...f('email')} />
          {!d && <LtrInput type="password" autoComplete="new-password" label={t('field.password')} hint={t('admin.passwordHint')} {...f('password')} />}
        </div>
      </Card>
      <ErrorNotice error={save.error} />
      <Button type="submit" busy={save.isPending}>{t(d ? 'common.save' : 'admin.addDoctor')}</Button>
    </form>
  )
}
