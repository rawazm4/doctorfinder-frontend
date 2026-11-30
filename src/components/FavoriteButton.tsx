import { Heart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFavorites } from './useFavorites'

export function FavoriteButton({ id, name }: { id: number; name: string }) {
  const { t } = useTranslation()
  const { has, toggle, query } = useFavorites()
  const on = has(id)
  return (
    <button type="button" aria-pressed={on} disabled={toggle.isPending || !query.data} onClick={() => toggle.mutate({ id, on: !on })}
      aria-label={t(on ? 'favorites.removeLabel' : 'favorites.addLabel', { name })}
      className="grid size-11 shrink-0 place-items-center rounded-xl text-danger hover:bg-danger-soft disabled:opacity-60">
      <Heart className={`size-5 ${on ? 'fill-current' : ''}`} aria-hidden />
    </button>
  )
}
