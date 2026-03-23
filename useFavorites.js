import { useState, useEffect } from 'react'
import { useAuth } from './useAuth'
import { getFavorites, addFavorite, removeFavorite } from '../lib/supabase'

export function useFavorites() {
  const { user } = useAuth()
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) { setFavorites([]); return }
    setLoading(true)
    getFavorites(user.id).then(ids => {
      setFavorites(ids)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [user])

  async function toggle(gameId) {
    if (!user) return
    const isFav = favorites.includes(gameId)
    // Optimistic update
    setFavorites(prev => isFav ? prev.filter(id => id !== gameId) : [...prev, gameId])
    try {
      if (isFav) await removeFavorite(user.id, gameId)
      else await addFavorite(user.id, gameId)
    } catch {
      // Revert on error
      setFavorites(prev => isFav ? [...prev, gameId] : prev.filter(id => id !== gameId))
    }
  }

  return { favorites, loading, toggle, isFavorite: (id) => favorites.includes(id) }
}
