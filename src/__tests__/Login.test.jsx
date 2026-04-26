import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import Login from '../pages/Login'

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(() => ({
    login: vi.fn(),
    register: vi.fn(),
    loading: false,
    error: null,
  })),
}))

test('contient un champ email', () => {
  render(<MemoryRouter><Login /></MemoryRouter>)
  expect(screen.getByPlaceholderText('exemple@mail.com')).toBeInTheDocument()
})

test('contient un champ mot de passe', () => {
  render(<MemoryRouter><Login /></MemoryRouter>)
  expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
})
