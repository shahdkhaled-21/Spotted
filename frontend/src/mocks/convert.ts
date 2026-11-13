import type { VenueDetail, VenueSummary } from '../types/venue'
import { computeOpenNow } from './openNow'
import type { MockVenue } from './venues'

// Full venue for the place profile and compare page: adds the computed openNow.
export function toDetail(v: MockVenue): VenueDetail {
  return { ...v, openNow: computeOpenNow(v.openingHours.value) }
}

// Short version for lists, saved places and comparisons.
export function toSummary(v: MockVenue, distanceKm?: number): VenueSummary {
  return {
    id: v.id,
    name: v.name,
    category: v.category,
    location: v.location,
    ...(distanceKm !== undefined && { distanceKm }),
    openNow: computeOpenNow(v.openingHours.value),
    openNowQuality: v.openingHours.quality,
    priceLevel: v.prices.value?.level ?? null,
    priceQuality: v.prices.quality,
    primaryPhotoUrl: v.photos.value?.[0]?.url ?? null,
    crowd: v.crowd,
  }
}

// Straight-line distance in km between two points (haversine formula).
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(a))
}