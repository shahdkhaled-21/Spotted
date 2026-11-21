import type { OpeningHoursEntry, Prices } from '../types/venue'

const DAY_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const DAY_NAMES_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']

// "08:00" -> "8:00 AM", "13:30" -> "1:30 PM", "00:00" or "24:00" -> "12:00 AM"
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const hour24 = h % 24 // turns "24:00" into 0
  const suffix = hour24 < 12 ? 'AM' : 'PM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`
}

// One line for the opening hours table: "8:00 AM - 11:00 PM" or "Closed".
export function formatHours(entry: OpeningHoursEntry, isAr: boolean = false): string {
  if (entry.isClosed || !entry.opensAt || !entry.closesAt) return isAr ? 'مغلق' : 'Closed'
  const nextDay = entry.closesAt < entry.opensAt ? (isAr ? ' (اليوم التالي)' : ' (next day)') : ''
  return `${formatTime(entry.opensAt)} - ${formatTime(entry.closesAt)}${nextDay}`
}

export const dayName = (weekday: number, isAr: boolean = false) =>
  isAr ? DAY_NAMES_AR[weekday] : DAY_NAMES_EN[weekday]

// Price level as "$" to "$$$$" with its description (handoff doc, section 2).
const PRICE_WORDS_EN = ['', 'Budget', 'Moderate', 'Pricey', 'Expensive']
const PRICE_WORDS_AR = ['', 'اقتصادي', 'متوسط', 'مرتفع', 'فاخر']

export function formatPrice(prices: Prices, isAr: boolean = false): string {
  const words = isAr ? PRICE_WORDS_AR : PRICE_WORDS_EN
  const range =
    prices.minEgp !== null && prices.maxEgp !== null
      ? ` · ${prices.minEgp}-${prices.maxEgp} ${isAr ? 'ج.م' : 'EGP'}`
      : ''
  return `${'$'.repeat(prices.level)} ${words[prices.level]}${range}`
}

// "850 m" below 1 km, "1.2 km" above.
export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
}

// Haversine formula to compute distance in km between two geo coordinates
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Generate Google Maps navigation link for coordinates and optional label
export function getGoogleMapsUrl(latitude: number, longitude: number, label?: string): string {
  const query = label ? `${encodeURIComponent(label)}` : `${latitude},${longitude}`
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&destination_place_id=${query}`
}
