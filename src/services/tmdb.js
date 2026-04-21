const BASE_URL = 'https://api.themoviedb.org/3'
const API_KEY = import.meta.env.VITE_TMDB_API_KEY || 'YOUR_API_KEY'

const get = async (endpoint, params = {}) => {
  const url = new URL(`${BASE_URL}${endpoint}`)
  url.searchParams.set('api_key', API_KEY)
  url.searchParams.set('language', 'fr-FR')
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  const res = await fetch(url)
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`)
  return res.json()
}

export const tmdb = {
  trending: () => get('/trending/movie/week'),
  search: (query, page = 1) => get('/search/movie', { query, page }),
  movie: (id) => get(`/movie/${id}`, { append_to_response: 'credits,videos,similar' }),
  popular: (page = 1) => get('/movie/popular', { page }),
  topRated: (page = 1) => get('/movie/top_rated', { page }),
  genres: () => get('/genre/movie/list'),
  imageUrl: (path, size = 'w500') =>
    path ? `https://image.tmdb.org/t/p/${size}${path}` : null,
}