// Data-quality labels. Every piece of venue information carries exactly one.
export type DataQualityLabel =
  | 'verified'
  | 'estimated'
  | 'user_reported'
  | 'simulated'
  | 'unavailable'

export type CrowdLevel = 'quiet' | 'moderate' | 'busy'

// 1 = budget ... 4 = expensive
export type PriceLevel = 1 | 2 | 3 | 4

// Wrapper used by every labelled information group (address, hours, prices, ...).
// When quality is 'unavailable', value and updatedAt are null.
export interface Provenanced<T> {
  value: T | null
  quality: DataQualityLabel
  updatedAt: string | null // ISO 8601, UTC
  sourceNote: string | null // short text, e.g. "Visited by team on 2 Nov 2026"
}

export interface Coordinates {
  latitude: number
  longitude: number
}
// ---- Information groups ----

export interface OpeningHoursEntry {
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6 // 0 = Sunday
  opensAt: string | null // "HH:mm", Cairo time
  closesAt: string | null // "HH:mm"; earlier than opensAt means the next day
  isClosed: boolean
}

export interface Prices {
  level: PriceLevel
  minEgp: number | null
  maxEgp: number | null
}

export interface Contact {
  phone: string | null
  website: string | null
}

export interface Photo {
  url: string
  caption: string | null
}

export interface CrowdInfo {
  level: CrowdLevel
  reportedAt: string // ISO 8601, UTC
  isStale: boolean // the server sets this from CROWD_STALE_MINUTES
}
// ---- Venues ----

// Used in lists, saved places and comparisons.
export interface VenueSummary {
  id: number
  name: string
  category: string
  location: Coordinates
  distanceKm?: number // only present when lat and lng were sent
  openNow: boolean | null // null = cannot tell (opening hours unavailable)
  openNowQuality: DataQualityLabel // quality of the hours behind openNow
  priceLevel: PriceLevel | null
  priceQuality: DataQualityLabel
  primaryPhotoUrl: string | null
  crowd: Provenanced<CrowdInfo>
}

// Used on the place profile and the compare page.
export interface VenueDetail {
  id: number
  name: string
  category: string
  description: string | null
  location: Coordinates
  address: Provenanced<string>
  openingHours: Provenanced<OpeningHoursEntry[]>
  openNow: boolean | null
  prices: Provenanced<Prices>
  amenities: Provenanced<string[]>
  contact: Provenanced<Contact>
  photos: Provenanced<Photo[]>
  crowd: Provenanced<CrowdInfo>
}
// ---- Users, saved items, API envelopes ----

export interface User {
  id: number
  name: string
  email: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface CrowdReport {
  id: number
  level: CrowdLevel
  reportedAt: string
  quality: 'user_reported' | 'simulated'
  isStale: boolean
}

export interface SavedPlace extends VenueSummary {
  savedAt: string
}

export interface SavedComparison {
  id: number
  name: string | null
  createdAt: string
  venues: VenueSummary[]
}

// Every list endpoint returns this envelope.
export interface ListResponse<T> {
  data: T[]
  total: number
  limit: number
  offset: number
  meta?: { excludedForUnavailableHours?: number }
}

// Every error from the API has this shape.
export interface ApiError {
  error: { code: string; message: string; details?: unknown[] }
}
