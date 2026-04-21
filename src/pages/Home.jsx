import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { tmdb } from '../services/tmdb'
import { useMovies } from '../hooks/useMovies'
import MovieCard from '../components/MovieCard'

const Home = () => {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const { data: trending, loading, error } = useMovies(() => tmdb.trending(), [])
  const { data: topRated } = useMovies(() => tmdb.topRated(), [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Votre journal cinéma personnel</h1>
          <p className="hero-sub">Découvrez, notez et sauvegardez vos films favoris</p>
          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Quel film cherchez-vous ?"
              className="hero-input"
            />
            <button type="submit" className="hero-btn">Rechercher</button>
          </form>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Tendances cette semaine</h2>
        {loading && <div className="loader">Chargement...</div>}
        {error && <div className="error-msg">Erreur : {error}. Vérifiez votre clé API TMDB.</div>}
        {trending && (
          <div className="movies-grid">
            {trending.results.slice(0, 12).map(m => <MovieCard key={m.id} movie={m} />)}
          </div>
        )}
      </section>

      {topRated && (
        <section className="section">
          <h2 className="section-title">Les mieux notés</h2>
          <div className="movies-grid">
            {topRated.results.slice(0, 8).map(m => <MovieCard key={m.id} movie={m} />)}
          </div>
        </section>
      )}
    </div>
  )
}

export default Home