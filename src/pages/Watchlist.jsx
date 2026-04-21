import { useState, useMemo } from 'react'
import { useWatchlist } from '../context/WatchlistContext'
import MovieCard from '../components/MovieCard'

const SORT_OPTIONS = [
  { value: 'recent',      label: 'Ajoutés récemment' },
  { value: 'alpha_asc',   label: 'Alphabétique A → Z' },
  { value: 'alpha_desc',  label: 'Alphabétique Z → A' },
  { value: 'rating_desc', label: 'Mieux notés en premier' },
  { value: 'rating_asc',  label: 'Moins bien notés en premier' },
]

const WatchlistCard = ({ movie }) => {
  const { toggleWatched } = useWatchlist()
  return (
    <div className="wl-card-wrap">
      <MovieCard movie={movie} />
      <button
        className={`btn-watched-toggle ${movie.watched ? 'active' : ''}`}
        onClick={(e) => { e.stopPropagation(); toggleWatched(movie.id) }}
      >
        {movie.watched ? '✓ Vu' : 'Marquer comme vu'}
      </button>
    </div>
  )
}

const Watchlist = () => {
  const { watchlist } = useWatchlist()
  const [filter, setFilter] = useState('all')
  const [sort, setSort]     = useState('recent')

  const displayed = useMemo(() => {
    let list = [...watchlist]

    if (filter === 'watched')   list = list.filter(m => m.watched)
    if (filter === 'unwatched') list = list.filter(m => !m.watched)

    switch (sort) {
      case 'alpha_asc':   list.sort((a, b) => (a.title ?? '').localeCompare(b.title ?? '')); break
      case 'alpha_desc':  list.sort((a, b) => (b.title ?? '').localeCompare(a.title ?? '')); break
      case 'rating_desc': list.sort((a, b) => (b.userRating ?? 0) - (a.userRating ?? 0));   break
      case 'rating_asc':  list.sort((a, b) => (a.userRating ?? 0) - (b.userRating ?? 0));   break
    }

    return list
  }, [watchlist, filter, sort])

  return (
    <div className="page">
      <div className="watchlist-header">
        <h1 className="page-title">Ma liste</h1>
        <div className="watchlist-controls">
          <div className="filter-tabs">
            {[['all', 'Tous'], ['unwatched', 'À voir'], ['watched', 'Vus']].map(([v, l]) => (
              <button
                key={v}
                className={`filter-tab ${filter === v ? 'active' : ''}`}
                onClick={() => setFilter(v)}
              >
                {l}
              </button>
            ))}
          </div>
          <select
            className="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {watchlist.length === 0 ? (
        <p className="empty-state">Votre liste est vide. Ajoutez des films depuis leur page de détail.</p>
      ) : displayed.length === 0 ? (
        <p className="empty-state">Aucun film pour ce filtre.</p>
      ) : (
        <div className="movies-grid">
          {displayed.map(movie => (
            <WatchlistCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Watchlist
