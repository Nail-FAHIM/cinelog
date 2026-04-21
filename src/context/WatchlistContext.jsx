import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import { useAuth } from './AuthContext'

const WatchlistContext = createContext(null)

const rowToMovie = (row, ratingMap = {}) => ({
  id: row.movie_id,
  title: row.movie_title,
  poster_path: row.movie_poster,
  release_date: row.movie_release_date,
  watched: row.watched ?? false,
  userRating: ratingMap[row.movie_id] ?? 0,
  created_at: row.created_at,
})

export const WatchlistProvider = ({ children }) => {
  const { user } = useAuth()
  const [watchlist, setWatchlist] = useState([])

  useEffect(() => {
    if (!user) { setWatchlist([]); return }

    Promise.all([
      supabase.from('watchlist').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('reviews').select('movie_id, rating').eq('user_id', user.id),
    ]).then(([{ data: wData }, { data: rData }]) => {
      const ratingMap = Object.fromEntries((rData ?? []).map(r => [r.movie_id, r.rating]))
      setWatchlist((wData ?? []).map(row => rowToMovie(row, ratingMap)))
    })
  }, [user])

  const add = async (movie) => {
    if (!user) return { error: 'Non connecté' }
    const { data, error } = await supabase
      .from('watchlist')
      .insert({
        user_id: user.id,
        movie_id: movie.id,
        movie_title: movie.title,
        movie_poster: movie.poster_path,
        movie_release_date: movie.release_date,
        watched: false,
      })
      .select()
      .single()
    if (error) return { error: error.message }
    // récupère la note éventuelle déjà en base
    const { data: rev } = await supabase.from('reviews').select('rating').eq('user_id', user.id).eq('movie_id', movie.id).maybeSingle()
    setWatchlist((prev) => [rowToMovie(data, { [movie.id]: rev?.rating ?? 0 }), ...prev])
    return { error: null }
  }

  const remove = async (id) => {
    if (!user) return { error: 'Non connecté' }
    const { error } = await supabase
      .from('watchlist')
      .delete()
      .eq('user_id', user.id)
      .eq('movie_id', id)
    if (error) return { error: error.message }
    setWatchlist((prev) => prev.filter((m) => m.id !== id))
    return { error: null }
  }

  const toggleWatched = async (id) => {
    if (!user) return
    const movie = watchlist.find((m) => m.id === id)
    if (!movie) return
    const newWatched = !movie.watched
    const { error } = await supabase
      .from('watchlist')
      .update({ watched: newWatched })
      .eq('user_id', user.id)
      .eq('movie_id', id)
    if (!error) setWatchlist((prev) => prev.map((m) => m.id === id ? { ...m, watched: newWatched } : m))
  }

  // Met à jour le userRating local quand une review est créée/modifiée
  const syncRating = (movieId, rating) => {
    setWatchlist((prev) => prev.map((m) => m.id === movieId ? { ...m, userRating: rating } : m))
  }

  const setRating = () => {} // conservé pour compatibilité
  const isInWatchlist = (id) => watchlist.some((m) => m.id === id)

  return (
    <WatchlistContext.Provider value={{ watchlist, add, remove, toggleWatched, syncRating, setRating, isInWatchlist }}>
      {children}
    </WatchlistContext.Provider>
  )
}

export const useWatchlist = () => {
  const ctx = useContext(WatchlistContext)
  if (!ctx) throw new Error('useWatchlist must be inside WatchlistProvider')
  return ctx
}
