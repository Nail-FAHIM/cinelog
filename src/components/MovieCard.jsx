import { Link } from 'react-router-dom'
import { useWatchlist } from '../context/WatchlistContext'
import { tmdb } from '../services/tmdb'

const MovieCard = ({ movie }) => {
  const { add, remove, isInWatchlist } = useWatchlist()
  const inList = isInWatchlist(movie.id)
  const poster = tmdb.imageUrl(movie.poster_path, 'w342')
  const year = movie.release_date?.slice(0, 4)
  const rating = movie.vote_average?.toFixed(1)

  const handleWatchlist = (e) => {
    e.preventDefault()
    inList ? remove(movie.id) : add(movie)
  }

  return (
    <Link to={`/movie/${movie.id}`} className="movie-card">
      <div className="movie-poster">
        {poster
          ? <img src={poster} alt={movie.title} loading="lazy" />
          : <div className="poster-placeholder"><span>🎬</span></div>
        }
        <div className="movie-overlay">
          <button
            className={`watchlist-btn ${inList ? 'active' : ''}`}
            onClick={handleWatchlist}
            title={inList ? 'Retirer' : 'Ajouter à ma liste'}
          >
            {inList ? '✓' : '+'}
          </button>
        </div>
        {rating && (
          <div className="rating-badge">
            <span>⭐</span> {rating}
          </div>
        )}
      </div>
      <div className="movie-info">
        <h3 className="movie-title">{movie.title}</h3>
        {year && <span className="movie-year">{year}</span>}
      </div>
    </Link>
  )
}

export default MovieCard