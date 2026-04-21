import { useParams } from 'react-router-dom'
import { useState } from 'react'
import { tmdb } from '../services/tmdb'
import { useMovies } from '../hooks/useMovies'
import { useWatchlist } from '../context/WatchlistContext'
import { useReview } from '../hooks/useReview'
import RatingStars from '../components/RatingStars'
import MovieCard from '../components/MovieCard'
import ReviewSection from '../components/ReviewSection'

const MovieDetail = () => {
  const { id } = useParams()
  const { add, remove, isInWatchlist, syncRating } = useWatchlist()
  const { data: movie, loading, error } = useMovies(() => tmdb.movie(id), [id])
  const { review, upsertRating, upsertReview, deleteReview } = useReview(Number(id))
  const [watchlistError, setWatchlistError] = useState(null)

  const handleRatingChange = async (r) => {
    await upsertRating(r)
    syncRating(Number(id), r)
  }

  const handleReviewSubmit = async (rating, comment) => {
    const result = await upsertReview(rating, comment)
    if (!result.error) syncRating(Number(id), rating)
    return result
  }

  const handleReviewDelete = async () => {
    await deleteReview()
    syncRating(Number(id), 0)
  }

  const inList = isInWatchlist(Number(id))

  if (loading) return <div className="page"><div className="loader">Chargement...</div></div>
  if (error) return <div className="page"><div className="error-msg">Erreur : {error}</div></div>
  if (!movie) return null

  const backdrop = tmdb.imageUrl(movie.backdrop_path, 'original')
  const poster = tmdb.imageUrl(movie.poster_path, 'w500')
  const director = movie.credits?.crew?.find(p => p.job === 'Director')
  const cast = movie.credits?.cast?.slice(0, 6) || []
  const trailer = movie.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube')
  const similar = movie.similar?.results?.slice(0, 4) || []

  const handleWatchlist = async () => {
    const result = inList ? await remove(movie.id) : await add(movie)
    if (result?.error) {
      setWatchlistError('Impossible de modifier la liste. Vérifiez que la table watchlist existe dans Supabase.')
      setTimeout(() => setWatchlistError(null), 5000)
    }
  }

  return (
    <div className="page movie-detail-page">
      {backdrop && (
        <div className="backdrop" style={{ backgroundImage: `url(${backdrop})` }}>
          <div className="backdrop-overlay" />
        </div>
      )}

      <div className="detail-content">
        <div className="detail-main">
          {poster && (
            <div className="detail-poster">
              <img src={poster} alt={movie.title} />
            </div>
          )}
          <div className="detail-info">
            <h1 className="detail-title">{movie.title}</h1>
            {movie.tagline && <p className="detail-tagline">"{movie.tagline}"</p>}

            <div className="detail-meta">
              {movie.release_date && <span>{movie.release_date.slice(0, 4)}</span>}
              {movie.runtime && <span>{movie.runtime} min</span>}
              {movie.vote_average && <span>⭐ {movie.vote_average.toFixed(1)}/10</span>}
              {movie.genres?.map(g => <span key={g.id} className="genre-tag">{g.name}</span>)}
            </div>

            {director && <p className="detail-director">Réalisateur : <strong>{director.name}</strong></p>}

            <p className="detail-overview">{movie.overview || 'Aucun synopsis disponible.'}</p>

            {watchlistError && <div className="error-msg" style={{ marginBottom: 16 }}>{watchlistError}</div>}
            <div className="detail-actions">
              <button
                className={`btn-watchlist ${inList ? 'active' : ''}`}
                onClick={handleWatchlist}
              >
                {inList ? '✓ Dans ma liste' : '+ Ajouter à ma liste'}
              </button>
              {trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-trailer"
                >
                  ▶ Bande-annonce
                </a>
              )}
            </div>

            {inList && (
              <div className="user-rating">
                <p>Ma note :</p>
                <RatingStars
                  value={review?.rating ?? 0}
                  onChange={handleRatingChange}
                />
              </div>
            )}
          </div>
        </div>

        {cast.length > 0 && (
          <section className="cast-section">
            <h2>Casting</h2>
            <div className="cast-list">
              {cast.map(p => (
                <div key={p.id} className="cast-item">
                  <div className="cast-avatar">
                    {p.profile_path
                      ? <img src={tmdb.imageUrl(p.profile_path, 'w185')} alt={p.name} />
                      : <span>👤</span>
                    }
                  </div>
                  <p className="cast-name">{p.name}</p>
                  <p className="cast-char">{p.character}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <ReviewSection
          movieId={Number(id)}
          myReview={review}
          onReviewSubmit={handleReviewSubmit}
          onReviewDelete={handleReviewDelete}
        />

        {similar.length > 0 && (
          <section className="section">
            <h2 className="section-title">Films similaires</h2>
            <div className="movies-grid">
              {similar.map(m => <MovieCard key={m.id} movie={m} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default MovieDetail
