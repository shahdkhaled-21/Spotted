import { ApiRequestError } from '../api/client'
import type { VenueQuery } from '../api/venues'
import { toDetail } from './convert'
import { listVenues } from './listVenues'
import { MOCK_VENUES } from './venues'

// Fixed lists for now (handoff doc, section 2).
const CATEGORIES = ['Cafe', 'Restaurant', 'Study space', 'Fast food', 'Dessert']
const AMENITIES = [
  'Wi-Fi',
  'Power outlets',
  'Outdoor seating',
  'Air conditioning',
  'Parking',
  'Wheelchair accessible',
  'Group seating',
]
const named = (names: string[]) => ({ data: names.map((name, i) => ({ id: i + 1, name })) })

const ALLOWED_PARAMS = new Set([
  'q', 'category', 'priceMin', 'priceMax', 'amenities', 'openNow',
  'lat', 'lng', 'maxDistanceKm', 'sort', 'limit', 'offset',
])

const invalid = (message: string): never => {
  throw new ApiRequestError(400, 'VALIDATION_ERROR', message)
}

// Turns the URL's query string back into a VenueQuery. Unknown or malformed
// values are errors, never silently ignored (contract, section 4.3).
function parseVenueQuery(params: URLSearchParams): VenueQuery {
  for (const key of params.keys()) {
    if (!ALLOWED_PARAMS.has(key)) invalid(`Unknown filter: ${key}.`)
  }
  const number = (key: string): number | undefined => {
    const raw = params.get(key)
    if (raw === null) return undefined
    const n = Number(raw)
    return raw.trim() === '' || Number.isNaN(n) ? invalid(`${key} must be a number.`) : n
  }
  const list = (key: string) => params.get(key)?.split(',').filter(Boolean)

  const sort = params.get('sort')
  if (sort !== null && !['distance', 'name', 'price'].includes(sort)) {
    invalid('sort must be distance, name or price.')
  }
  const openNow = params.get('openNow')
  if (openNow !== null && openNow !== 'true' && openNow !== 'false') {
    invalid('openNow must be true or false.')
  }

  return {
    q: params.get('q') ?? undefined,
    category: list('category'),
    amenities: list('amenities'),
    priceMin: number('priceMin'),
    priceMax: number('priceMax'),
    lat: number('lat'),
    lng: number('lng'),
    maxDistanceKm: number('maxDistanceKm'),
    limit: number('limit'),
    offset: number('offset'),
    openNow: openNow === null ? undefined : openNow === 'true',
    sort: (sort as VenueQuery['sort']) ?? undefined,
  }
}

// Answers the same paths as the real API. Accounts, saved items and crowd
// reports are added in the next piece.
export async function mockRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  // A short delay so loading states can be seen and tested.
  await new Promise((resolve) => setTimeout(resolve, 300))

  const method = (options.method ?? 'GET').toUpperCase()
  const [pathname, search = ''] = path.split('?')
  const params = new URLSearchParams(search)

  if (method === 'GET') {
    if (pathname === '/health') return { status: 'ok' } as T
    if (pathname === '/categories') return named(CATEGORIES) as T
    if (pathname === '/amenities') return named(AMENITIES) as T
    if (pathname === '/venues') return listVenues(parseVenueQuery(params)) as T

    const match = pathname.match(/^\/venues\/(\d+)$/)
    if (match) {
      const venue = MOCK_VENUES.find((v) => v.id === Number(match[1]))
      if (!venue) throw new ApiRequestError(404, 'NOT_FOUND', 'Venue not found.')
      return toDetail(venue) as T
    }
  }

  throw new ApiRequestError(404, 'NOT_FOUND', `Mock mode does not support ${method} ${pathname} yet.`)
}