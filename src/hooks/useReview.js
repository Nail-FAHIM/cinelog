import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'

export const useReview = (movieId) => {
  const { user } = useAuth()
  const [review, setReview] = useState(null)
  const [loadingReview, setLoadingReview] = useState(true)

  useEffect(() => {
    if (!user || !movieId) { setReview(null); setLoadingReview(false); return }
    supabase
      .from('reviews')
      .select('*')
      .eq('user_id', user.id)
      .eq('movie_id', movieId)
      .maybeSingle()
      .then(({ data }) => { setReview(data ?? null); setLoadingReview(false) })
  }, [movieId, user])

  const upsertRating = async (rating) => {
    if (!user) return
    const { data } = review
      ? await supabase.from('reviews')
          .update({ rating, user_name: user.name })
          .eq('id', review.id)
          .select().single()
      : await supabase.from('reviews')
          .insert({ user_id: user.id, movie_id: movieId, rating, user_name: user.name })
          .select().single()
    if (data) setReview(data)
  }

  const upsertReview = async (rating, comment) => {
    if (!user) return { error: { message: 'Non connecté' } }
    const { data, error } = review
      ? await supabase.from('reviews')
          .update({ rating, comment: comment || null, user_name: user.name })
          .eq('id', review.id)
          .select().single()
      : await supabase.from('reviews')
          .insert({ user_id: user.id, movie_id: movieId, rating, comment: comment || null, user_name: user.name })
          .select().single()
    if (data) setReview(data)
    return { data, error }
  }

  const deleteReview = async () => {
    if (!review) return
    await supabase.from('reviews').delete().eq('id', review.id)
    setReview(null)
  }

  return { review, loadingReview, upsertRating, upsertReview, deleteReview }
}
