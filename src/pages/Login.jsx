import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Login = () => {
  const { login, register, loading, error } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email: '', password: '', name: '' })
  const [confirmationSent, setConfirmationSent] = useState(false)

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
        navigate(from, { replace: true })
      } else {
        const result = await register(form.email, form.password, form.name)
        if (result?.needsConfirmation) {
          setConfirmationSent(true)
        } else {
          navigate(from, { replace: true })
        }
      }
    } catch {}
  }

  const switchMode = () => {
    setConfirmationSent(false)
    setMode((m) => (m === 'login' ? 'register' : 'login'))
  }

  if (confirmationSent) {
    return (
      <div className="page auth-page">
        <div className="auth-card">
          <div className="auth-logo">🎬 CineLog</div>
          <h1 className="auth-title">Vérifiez votre email</h1>
          <p className="auth-info">
            Un lien de confirmation a été envoyé à <strong>{form.email}</strong>.
            Cliquez sur ce lien pour activer votre compte.
          </p>
          <button className="btn-submit" onClick={() => setConfirmationSent(false)}>
            Retour à la connexion
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page auth-page">
      <div className="auth-card">
        <div className="auth-logo">🎬 CineLog</div>
        <h1 className="auth-title">
          {mode === 'login' ? 'Connexion' : 'Créer un compte'}
        </h1>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label>Prénom</label>
              <input
                type="text"
                value={form.name}
                onChange={update('name')}
                placeholder="Votre prénom"
                className="form-input"
                required
              />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="exemple@mail.com"
              className="form-input"
              required
            />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input
              type="password"
              value={form.password}
              onChange={update('password')}
              placeholder="••••••••"
              className="form-input"
              required
              minLength={6}
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Chargement...' : mode === 'login' ? 'Se connecter' : "S'inscrire"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? 'Pas encore de compte ?' : 'Déjà un compte ?'}
          <button className="auth-switch-btn" onClick={switchMode}>
            {mode === 'login' ? "S'inscrire" : 'Se connecter'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default Login
