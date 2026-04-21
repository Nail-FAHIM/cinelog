import { useSearchParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { tmdb } from '../services/tmdb'
import MovieCard from '../components/MovieCard'

const Search = () => {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)

  useEffect(() => {
    if (!query) return
    setLoading(true)
    setError(null)
    tmdb.search(query, page)
      .then(data => {
        setResults(data.results || [])
        setTotalPages(Math.min(data.total_pages, 10))
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [query, page])

  useEffect(() => { setPage(1) }, [query])

  return (
    <div className="page search-page">
      <div className="search-header">
        <h1 className="page-title">
          {query ? `Résultats pour "${query}"` : 'Rechercher'}
        </h1>
      </div>

      {loading && <div className="loader">Recherche en cours...</div>}
      {error && <div className="error-msg">Erreur : {error}</div>}

      {!loading && results.length === 0 && query && (
        <div className="empty-state">
          <span className="empty-icon">🔍</span>
          <p>Aucun film trouvé pour "{query}"</p>
        </div>
      )}

      {results.length > 0 && (
        <>
          <div className="movies-grid">
            {results.map(m => <MovieCard key={m.id} movie={m} />)}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="page-btn">
                ← Précédent
              </button>
              <span className="page-info">Page {page} / {totalPages}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="page-btn">
                Suivant →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Search