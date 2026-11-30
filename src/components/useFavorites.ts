import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { favorites } from '../api'

export function useFavorites() {
  const client = useQueryClient()
  const query = useQuery({ queryKey: ['favorites'], queryFn: favorites.all })
  const toggle = useMutation({
    mutationFn: ({ id, on }: { id: number; on: boolean }) => (on ? favorites.add(id) : favorites.remove(id)),
    onSettled: () => client.invalidateQueries({ queryKey: ['favorites'] }),
  })
  return { query, toggle, has: (id: number) => !!query.data?.some((f) => f.doctorId === id) }
}
