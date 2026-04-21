import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useWatchlist } from '../context/WatchlistContext'

const Header = () => {
  const { user, logout } = useAuth()
  const { watchlist } = useWatchlist()
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`)
      setQuery('')
    }
  }

  const isActive = (path) => location.pathname === path

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          <span className="logo-icon">🎬</span>
          <span className="logo-text">CineLog</span>
        </Link>

        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Rechercher un film..."
            className="search-input"
          />
          <button type="submit" className="search-btn">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
          </button>
        </form>

        <nav className="nav">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Accueil</Link>
          <Link to="/watchlist" className={`nav-link ${isActive('/watchlist') ? 'active' : ''}`}>
            Ma liste
            {watchlist.length > 0 && <span className="badge">{watchlist.length}</span>}
          </Link>
          {user ? (
            <div className="user-menu">
              <button className="user-btn" onClick={() => setMenuOpen(o => !o)}>
                <span className="avatar">{user.name[0].toUpperCase()}</span>
                <span>{user.name}</span>
              </button>
              {menuOpen && (
                <div className="dropdown">
                  <button onClick={() => { logout(); setMenuOpen(false) }} className="dropdown-item">
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-login">Connexion</Link>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header