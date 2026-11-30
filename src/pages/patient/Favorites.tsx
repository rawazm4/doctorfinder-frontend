import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FavoriteButton } from '../../components/FavoriteButton'
import { Avatar, Card, Empty, LoadError, Loading } from '../../components/ui'
import { useFavorites } from '../../components/useFavorites'
import { label } from '../../lib/format'

export function Favorites() {
  const { t } = useTranslation()
  const { query } = useFavorites()
  return (
    <>
      <h1 className="mb-5 text-2xl font-extrabold">{t('nav.favorites')}</h1>
      {query.isPending ? <Loading /> : query.isError ? <LoadError error={query.error} retry={() => void query.refetch()} />
        : !query.data.length ? <Empty title={t('favorites.none')} text={t('favorites.noneText')} action={<Link to="/doctors" className="font-semibold text-brand underline">{t('nav.doctors')}</Link>} />
        : <ul className="grid gap-4 md:grid-cols-2">{query.data.map((f) => (
            <li key={f.id}><Card className="flex items-center gap-4">
              <Avatar name={f.doctorName} />
              <div className="min-w-0 flex-1">
                <Link to={`/doctors/${f.doctorId}`} className="font-bold break-words hover:underline">{t('doctor.name', { name: f.doctorName })}</Link>
                <p className="text-sm text-ink-soft"><bdi>{label(t, 'specialty', f.specialty)}</bdi> · <bdi>{f.practiceName}</bdi></p>
              </div>
              <FavoriteButton id={f.doctorId} name={f.doctorName} />
            </Card></li>))}</ul>}
    </>
  )
}
