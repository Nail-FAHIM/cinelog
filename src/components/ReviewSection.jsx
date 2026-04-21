import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'

const StarPicker = ({ value, onChange }) => {
  const [hover, setHover] = useState(0)
  return (
    <div className="star-picker">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          className={`star-btn ${n <= (hover || value) ? 'active' : ''}`}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          aria-label={`${n}/10`}
        >
          ★
        </button>
      ))}
      <span className="star-label">{value > 0 ? `${value}/10` : '—'}</span>
    </div>
  )
}

// myReview, onReviewSubmit, onReviewDelete viennent de useReview dans MovieDetail
const ReviewSection = ({ movieId, myReview, onReviewSubmit, onReviewDelete }) => {
  const { user } = useAuth()
  const [otherReviews, setOtherReviews] = useState([])
  const [form, setForm] = useState({ rating: 0, comment: '' })
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  // Sync form quand myReview change (ex: note via RatingStars)
  useEffect(() => {
    setForm({
      rating: myReview?.rating ?? 0,
      comment: myReview?.comment ?? '',
    })
  }, [myReview])

  // Fetch les avis des autres users
  useEffect(() => {
    setLoading(true)
    supabase
      .from('reviews')
      .select('*')
      .eq('movie_id', movieId)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOtherReviews((data ?? []).filter(r => r.user_id !== user?.id))
        setLoading(false)
      })
  }, [movieId, user, myReview?.id]) // refetch quand un avis est créé/supprimé

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.rating === 0) { setError('Veuillez choisir une note.'); return }
    setSubmitting(true)
    setError(null)
    const { error: err } = await onReviewSubmit(form.rating, form.comment)
    if (err) {
      setError(`Erreur : ${err.message}`)
    } else {
      setEditing(false)
    }
    setSubmitting(false)
  }

  const handleDelete = async () => {
    await onReviewDelete()
    setForm({ rating: 0, comment: '' })
    setEditing(false)
  }

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  const showForm = user && (!myReview || editing)

  return (
    <section className="review-section section">
      <h2 className="section-title">Avis des spectateurs</h2>

      {user && !myReview && !editing && (
        <div className="review-cta">
          <button className="btn-review-add" onClick={() => setEditing(true)}>
            + Laisser un avis
          </button>
        </div>
      )}

      {showForm && (
        <form className="review-form" onSubmit={handleSubmit}>
          <p className="review-form-title">{myReview ? 'Modifier mon avis' : 'Mon avis'}</p>
          <StarPicker value={form.rating} onChange={(r) => setForm((f) => ({ ...f, rating: r }))} />
          <textarea
            className="review-textarea"
            placeholder="Votre commentaire (optionnel)"
            value={form.comment}
            onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
            rows={3}
          />
          {error && <p className="form-error">{error}</p>}
          <div className="review-form-actions">
            <button type="submit" className="btn-submit" disabled={submitting}>
              {submitting ? 'Envoi...' : myReview ? 'Mettre à jour' : 'Publier'}
            </button>
            {editing && myReview && (
              <button type="button" className="btn-cancel" onClick={() => setEditing(false)}>
                Annuler
              </button>
            )}
          </div>
        </form>
      )}

      {myReview && !editing && (
        <div className="review-card review-card--mine">
          <div className="review-header">
            <span className="review-author">Moi</span>
            <span className="review-rating">★ {myReview.rating}/10</span>
            <span className="review-date">{formatDate(myReview.created_at)}</span>
            <div className="review-actions">
              <button className="btn-review-edit" onClick={() => setEditing(true)}>Modifier</button>
              <button className="btn-review-delete" onClick={handleDelete}>Supprimer</button>
            </div>
          </div>
          {myReview.comment && <p className="review-comment">{myReview.comment}</p>}
        </div>
      )}

      {loading ? (
        <p className="loader">Chargement des avis...</p>
      ) : (
        <div className="reviews-list">
          {otherReviews.length === 0 && !myReview && (
            <p className="review-empty">Aucun avis pour ce film. Soyez le premier !</p>
          )}
          {otherReviews.map((r) => (
            <div key={r.id} className="review-card">
              <div className="review-header">
                <span className="review-author">{r.user_name || 'Anonyme'}</span>
                <span className="review-rating">★ {r.rating}/10</span>
                <span className="review-date">{formatDate(r.created_at)}</span>
              </div>
              {r.comment && <p className="review-comment">{r.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default ReviewSection
