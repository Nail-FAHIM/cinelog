import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import MovieCard from '../components/MovieCard'

vi.mock('../context/WatchlistContext', () => ({
  useWatchlist: vi.fn(() => ({
    add: vi.fn(),
    remove: vi.fn(),
    isInWatchlist: vi.fn(() => false),
  })),
}))

vi.mock('../services/tmdb', () => ({
  tmdb: { imageUrl: vi.fn(() => null) },
}))

const movie = {
  id: 1,
  title: 'Parasite',
  release_date: '2019-05-30',
  poster_path: null,
  vote_average: 8.5,
}

test('affiche le titre du film', () => {
  render(<MemoryRouter><MovieCard movie={movie} /></MemoryRouter>)
  expect(screen.getByText('Parasite')).toBeInTheDocument()
})

test("affiche l'année de sortie", () => {
  render(<MemoryRouter><MovieCard movie={movie} /></MemoryRouter>)
  expect(screen.getByText('2019')).toBeInTheDocument()
})
