import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import RatingStars from '../components/RatingStars'

test('rend exactement 10 étoiles', () => {
  render(<RatingStars value={0} onChange={() => {}} />)
  // chaque étoile est un <button>
  expect(screen.getAllByRole('button')).toHaveLength(10)
})

test('appelle onChange avec 7 quand on clique la 7ème étoile', async () => {
  const onChange = vi.fn()
  render(<RatingStars value={0} onChange={onChange} />)
  const stars = screen.getAllByRole('button')
  await userEvent.click(stars[6]) // index 6 = 7ème étoile
  expect(onChange).toHaveBeenCalledWith(7)
})
