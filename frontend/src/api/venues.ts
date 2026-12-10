import type { ListResponse, VenueDetail, VenueSummary } from '../types/venue'
import { request } from './client'

// Filters for GET /venues. Names match the API and the URL query string
// (handoff doc, sections 4.3 and 5.2).
export interface VenueQuery {
  q?: string
  category?: string[] // match any
  priceMin?: number
  priceMax?: number
  amenities?: string[] // a venue must have all of them
  openNow?: boolean
  lat?: number
  lng?: number
  maxDistanceKm?: number
  sort?: 'distance' | 'name' | 'price'
  limit?: number
  offset?: number
}

// Turns a VenueQuery into "?a=1&b=2". Empty and undefined values are skipped.
function toQueryString(query: VenueQuery): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === '') continue
    if (Array.isArray(value)) {
      if (value.length > 0) params.set(key, value.join(','))
    } else {
      params.set(key, String(value))
    }
  }
  const text = params.toString()
  return text ? `?${text}` : ''
}

interface NamedItem {
  id: number
  name: string
}

export const getHealth = () => request<{ status: string }>('/health')

export const getCategories = () => request<{ data: NamedItem[] }>('/categories')

export const getAmenities = () => request<{ data: NamedItem[] }>('/amenities')

export const getVenues = (query: VenueQuery = {}, signal?: AbortSignal) =>
  request<ListResponse<VenueSummary>>(`/venues${toQueryString(query)}`, { signal })

export const getVenue = (id: number) => request<VenueDetail>(`/venues/${id}`)

export interface CreateCrowdReport {
  level: 'quiet' | 'moderate' | 'busy'
  noiseLevel?: 'whisper' | 'normal' | 'loud'
  hasOutlets?: boolean | null
  hasWifi?: boolean | null
  note?: string
}

export const submitCrowdReport = (venueId: number, body: CreateCrowdReport) =>
  request<{
    id: number
    level: 'quiet' | 'moderate' | 'busy'
    reportedAt: string
    quality: 'user_reported'
    isStale: boolean
  }>(`/venues/${venueId}/crowd-reports`, {
    method: 'POST',
    body: JSON.stringify(body),
  })