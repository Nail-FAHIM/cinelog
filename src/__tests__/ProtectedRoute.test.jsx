import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { vi } from 'vitest'
import ProtectedRoute from '../components/ProtectedRoute'
import { useAuth } from '../context/AuthContext'

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}))

test('redirige vers /login si non connecté', () => {
  vi.mocked(useAuth).mockReturnValue({ user: null })

  render(
    <MemoryRouter initialEntries={['/watchlist']}>
      <Routes>
        <Route path="/login"    element={<div>Page Login</div>} />
        <Route path="/watchlist" element={
          <ProtectedRoute><div>Contenu protégé</div></ProtectedRoute>
        } />
      </Routes>
    </MemoryRouter>
  )

  expect(screen.getByText('Page Login')).toBeInTheDocument()
  expect(screen.queryByText('Contenu protégé')).not.toBeInTheDocument()
})

test('affiche les enfants si connecté', () => {
  vi.mocked(useAuth).mockReturnValue({ user: { id: '1', email: 'test@test.com', name: 'Test' } })

  render(
    <MemoryRouter>
      <ProtectedRoute><div>Contenu protégé</div></ProtectedRoute>
    </MemoryRouter>
  )

  expect(screen.getByText('Contenu protégé')).toBeInTheDocument()
})
