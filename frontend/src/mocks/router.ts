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
    if (pathname === '/me') {
      const token = localStorage.getItem('spotted_token')
      if (!token) throw new ApiRequestError(401, 'UNAUTHORIZED', 'Not authenticated.')
      try {
        const savedUser = localStorage.getItem('spotted_mock_current_user')
        if (savedUser) return JSON.parse(savedUser) as T
      } catch {
        // fallback
      }
      return { id: 1, name: 'Alexandria Scout', email: 'scout@spotted.eg' } as T
    }

    const match = pathname.match(/^\/venues\/(\d+)$/)
    if (match) {
      const venue = MOCK_VENUES.find((v) => v.id === Number(match[1]))
      if (!venue) throw new ApiRequestError(404, 'NOT_FOUND', 'Venue not found.')
      return toDetail(venue) as T
    }
  }

  if (method === 'POST') {
    if (pathname === '/auth/login') {
      const body = options.body ? JSON.parse(options.body as string) : {}
      if (!body.email || !body.password) {
        throw new ApiRequestError(400, 'VALIDATION_ERROR', 'Email and password are required.')
      }
      const rawName = body.email.split('@')[0].replace(/[._]/g, ' ')
      const name = rawName.charAt(0).toUpperCase() + rawName.slice(1)
      const user = { id: 1, name, email: body.email }
      try {
        localStorage.setItem('spotted_mock_current_user', JSON.stringify(user))
      } catch {
        // ignore
      }
      return {
        token: 'mock-jwt-token-alexandria',
        user,
      } as T
    }

    if (pathname === '/auth/register') {
      const body = options.body ? JSON.parse(options.body as string) : {}
      if (!body.email || !body.password || !body.name) {
        throw new ApiRequestError(400, 'VALIDATION_ERROR', 'Name, email, and password are required.')
      }
      const user = { id: 1, name: body.name, email: body.email }
      try {
        localStorage.setItem('spotted_mock_current_user', JSON.stringify(user))
      } catch {
        // ignore
      }
      return {
        token: 'mock-jwt-token-alexandria',
        user,
      } as T
    }

    const crowdMatch = pathname.match(/^\/venues\/(\d+)\/crowd-reports$/)
    if (crowdMatch) {
      const venueId = Number(crowdMatch[1])
      const body = options.body ? JSON.parse(options.body as string) : {}
      const now = new Date().toISOString()
      const report = {
        level: body.level || 'moderate',
        reportedAt: now,
      }

      try {
        const raw = localStorage.getItem('spotted_mock_crowd_reports')
        const current = raw ? JSON.parse(raw) : {}
        current[venueId] = report
        localStorage.setItem('spotted_mock_crowd_reports', JSON.stringify(current))
      } catch {
        // ignore
      }

      return {
        id: Date.now(),
        level: report.level,
        reportedAt: now,
        quality: 'user_reported',
        isStale: false,
      } as T
    }
  }

  throw new ApiRequestError(404, 'NOT_FOUND', `Mock mode does not support ${method} ${pathname} yet.`)
}