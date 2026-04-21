import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../services/supabase'

const AuthContext = createContext(null)

const translateError = (message) => {
  if (!message) return 'Une erreur est survenue.'
  if (message.includes('Invalid login credentials')) return 'Email ou mot de passe incorrect.'
  if (message.includes('Email already registered') || message.includes('User already registered'))
    return 'Cette adresse email est déjà utilisée.'
  if (message.includes('Password should be at least 6 characters'))
    return 'Le mot de passe doit contenir au moins 6 caractères.'
  if (message.includes('Unable to validate email address')) return "Format d'email invalide."
  if (message.includes('Email not confirmed')) return 'Veuillez confirmer votre adresse email.'
  if (message.includes('signup_disabled')) return 'Les inscriptions sont désactivées.'
  if (message.includes('over_email_send_rate_limit') || message.includes('rate limit'))
    return 'Trop de tentatives. Veuillez réessayer dans quelques minutes.'
  return message
}

const normalizeUser = (supabaseUser) => {
  if (!supabaseUser) return null
  return {
    id: supabaseUser.id,
    email: supabaseUser.email,
    name: supabaseUser.user_metadata?.name || supabaseUser.email.split('@')[0],
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // onAuthStateChange fires immediately with INITIAL_SESSION — no need for getSession()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(normalizeUser(session?.user ?? null))
      setLoading(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  const login = async (email, password) => {
    setLoading(true)
    setError(null)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw new Error(translateError(error.message))
    } catch (e) {
      setError(e.message)
      throw e
    } finally {
      setLoading(false)
    }
  }

  const register = async (email, password, name) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      })
      if (error) throw new Error(translateError(error.message))
      if (!data.session) return { needsConfirmation: true }
    } catch (e) {
      setError(e.message)
      throw e
    } finally {
      setLoading(false)
    }
    return { needsConfirmation: false }
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
