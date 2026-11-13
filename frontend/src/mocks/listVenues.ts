import { ApiRequestError } from '../api/client'
import type { VenueQuery } from '../api/venues'
import type { ListResponse, VenueSummary } from '../types/venue'
import { distanceKm, toSummary } from './convert'
import { MOCK_VENUES } from './venues'

// Invalid input is an error, never silently ignored (contract, section 4.3).
function invalid(message: string): never {
  throw new ApiRequestError(400, 'VALIDATION_ERROR', message)
}

// Mimics GET /venues: the same filters, sorting, paging and errors as the real backend.
export function listVenues(query: VenueQuery): ListResponse<VenueSummary> {
  const { q, category, priceMin, priceMax, amenities, openNow, lat, lng, maxDistanceKm, sort } =
    query
  const limit = query.limit ?? 50
  const offset = query.offset ?? 0
  const hasPoint = lat !== undefined && lng !== undefined

  // ---- Validation ----
  if ((lat === undefined) !== (lng === undefined)) invalid('lat and lng must be sent together.')
  if (maxDistanceKm !== undefined && !hasPoint) invalid('maxDistanceKm needs lat and lng.')
  if (sort === 'distance' && !hasPoint) invalid('Sorting by distance needs lat and lng.')
  for (const p of [priceMin, priceMax]) {
    if (p !== undefined && (p < 1 || p > 4)) invalid('Price level must be between 1 and 4.')
  }
  if (limit < 1 || limit > 100) invalid('limit must be between 1 and 100.')
  if (offset < 0) invalid('offset cannot be negative.')

  // ---- Filtering (a venue must pass every filter that was sent) ----
  const text = q?.trim().toLowerCase()
  let rows = MOCK_VENUES.map((v) => ({
    v,
    km: hasPoint ? distanceKm(lat, lng, v.location.latitude, v.location.longitude) : undefined,
  })).filter(({ v, km }) => {
    if (text) {
      const haystack = `${v.name} ${v.category} ${v.description ?? ''}`.toLowerCase()
      if (!haystack.includes(text)) return false
    }
    if (category?.length && !category.includes(v.category)) return false // match any
    const level = v.prices.value?.level
    if (priceMin !== undefined && (level === undefined || level < priceMin)) return false
    if (priceMax !== undefined && (level === undefined || level > priceMax)) return false
    if (amenities?.length) {
      const has = v.amenities.value ?? []
      if (!amenities.every((a) => has.includes(a))) return false // must have all
    }
    if (maxDistanceKm !== undefined && km !== undefined && km > maxDistanceKm) return false
    return true
  })

  // "Open now" excludes venues whose hours are unavailable, and reports how many.
  let excluded = 0
  if (openNow) {
    const open = rows.filter(({ v }) => summaryOpenNow(v) === true)
    excluded = rows.filter(({ v }) => v.openingHours.quality === 'unavailable').length
    rows = open
  }

  // ---- Sorting (default: name) ----
  const order = sort ?? 'name'
  rows.sort((a, b) => {
    if (order === 'distance') return (a.km ?? 0) - (b.km ?? 0)
    if (order === 'price') {
      return (a.v.prices.value?.level ?? 99) - (b.v.prices.value?.level ?? 99) // unknown last
    }
    return a.v.name.localeCompare(b.v.name)
  })

  return {
    data: rows.slice(offset, offset + limit).map(({ v, km }) => toSummary(v, km)),
    total: rows.length,
    limit,
    offset,
    ...(openNow && { meta: { excludedForUnavailableHours: excluded } }),
  }
}

const summaryOpenNow = (v: (typeof MOCK_VENUES)[number]) => toSummary(v).openNow