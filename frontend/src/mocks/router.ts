import { mockLogin, mockMe, mockRegister } from './accounts'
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
  if (options.signal?.aborted) {
    throw new DOMException('The operation was aborted.', 'AbortError')
  }
  // A short delay so loading states can be seen and tested.
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 300)
    options.signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(new DOMException('The operation was aborted.', 'AbortError'))
      },
      { once: true },
    )
  })

  const method = (options.method ?? 'GET').toUpperCase()
  const [pathname, search = ''] = path.split('?')
  const params = new URLSearchParams(search)

  if (method === 'GET') {
    if (pathname === '/health') return { status: 'ok' } as T
    if (pathname === '/categories') return named(CATEGORIES) as T
    if (pathname === '/amenities') return named(AMENITIES) as T
    if (pathname === '/venues') return listVenues(parseVenueQuery(params)) as T
    if (pathname === '/me') return mockMe(localStorage.getItem('spotted_token')) as T
    if (pathname === '/me/crowd-reports') {
      const user = mockMe(localStorage.getItem('spotted_token'))
      if (!user) throw new ApiRequestError(401, 'UNAUTHORIZED', 'Please log in.')
      let reportsObj: Record<string, { level: string; reportedAt: string }>
      try {
        const raw = localStorage.getItem('spotted_mock_crowd_reports')
        reportsObj = raw ? JSON.parse(raw) : {}
      } catch {
        reportsObj = {}
      }
      const data = Object.entries(reportsObj).map(([vid, r], idx) => {
        const v = MOCK_VENUES.find((m) => m.id === Number(vid))
        return {
          id: idx + 1,
          venueId: Number(vid),
          venueName: v?.name ?? `Place #${vid}`,
          venueCategory: v?.category ?? 'Cafe',
          level: r.level,
          reportedAt: r.reportedAt,
          quality: 'user_reported',
          isStale: Date.now() - new Date(r.reportedAt).getTime() > 120 * 60_000,
        }
      })
      return { data, total: data.length, limit: 50, offset: 0, meta: {} } as T
    }

    const match = pathname.match(/^\/venues\/(\d+)$/)
    if (match) {
      const venue = MOCK_VENUES.find((v) => v.id === Number(match[1]))
      if (!venue) throw new ApiRequestError(404, 'NOT_FOUND', 'Venue not found.')
      return toDetail(venue) as T
    }
  }

  if (method === 'PATCH' && pathname === '/me') {
    const user = mockMe(localStorage.getItem('spotted_token'))
    if (!user) throw new ApiRequestError(401, 'UNAUTHORIZED', 'Please log in.')
    const body = options.body ? JSON.parse(options.body as string) : {}
    const updated = {
      ...user,
      name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : user.name,
    }
    try {
      localStorage.setItem('spotted_mock_current_user', JSON.stringify(updated))
    } catch {
      // ignore
    }
    return updated as T
  }

  if (method === 'POST') {
    if (pathname === '/auth/login') {
      const body = options.body ? JSON.parse(options.body as string) : {}
      return mockLogin(String(body.email ?? ''), String(body.password ?? '')) as T
    }

    if (pathname === '/auth/register') {
      const body = options.body ? JSON.parse(options.body as string) : {}
      return mockRegister(String(body.name ?? ''), String(body.email ?? ''), String(body.password ?? '')) as T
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