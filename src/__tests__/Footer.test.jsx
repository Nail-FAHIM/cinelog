import { render, screen } from '@testing-library/react'
import Footer from '../components/Footer'

test('affiche "CineLog"', () => {
  render(<Footer />)
  expect(screen.getByText(/CineLog/)).toBeInTheDocument()
})

test('affiche "TMDB"', () => {
  render(<Footer />)
  expect(screen.getByText(/TMDB/)).toBeInTheDocument()
})
