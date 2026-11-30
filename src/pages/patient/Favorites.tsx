import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { doctors } from '../../api'
import { DoctorCard } from '../../components/DoctorCard'
import { Empty, LoadError, Loading, PageHead } from '../../components/ui'
import { useFavorites } from '../../components/useFavorites'

export function Favorites() {
  const { t } = useTranslation()
  const { query } = useFavorites()
  const all = useQuery({ queryKey: ['doctors'], queryFn: doctors.all })
  const saved = all.data?.filter((d) => query.data?.some((f) => f.doctorId === d.id)) ?? []
  const failed = [query, all].find((q) => q.isError)
  return (
    <>
      <PageHead title={t('nav.favorites')} text={t('favorites.sub')} />
      {failed ? <LoadError error={failed.error} retry={() => { void query.refetch(); void all.refetch() }} /> : query.isPending || all.isPending ? <Loading />
        : !saved.length ? <Empty title={t('favorites.none')} text={t('favorites.noneText')} action={<Link to="/doctors" className="font-semibold text-brand underline">{t('nav.doctors')}</Link>} />
        : <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{saved.map((d) => <li key={d.id} className="grid"><DoctorCard doctor={d} /></li>)}</ul>}
    </>
  )
}
