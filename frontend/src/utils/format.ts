import type { OpeningHoursEntry, Prices } from '../types/venue'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// "08:00" -> "8:00 AM", "13:30" -> "1:30 PM", "00:00" or "24:00" -> "12:00 AM"
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const hour24 = h % 24 // turns "24:00" into 0
  const suffix = hour24 < 12 ? 'AM' : 'PM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`
}

// One line for the opening hours table: "8:00 AM - 11:00 PM" or "Closed".
export function formatHours(entry: OpeningHoursEntry): string {
  if (entry.isClosed || !entry.opensAt || !entry.closesAt) return 'Closed'
  const nextDay = entry.closesAt < entry.opensAt ? ' (next day)' : ''
  return `${formatTime(entry.opensAt)} - ${formatTime(entry.closesAt)}${nextDay}`
}

export const dayName = (weekday: number) => DAY_NAMES[weekday]

// Price level as "$" to "$$$$" with its description (handoff doc, section 2).
const PRICE_WORDS = ['', 'Budget', 'Moderate', 'Pricey', 'Expensive']
export function formatPrice(prices: Prices): string {
  const range =
    prices.minEgp !== null && prices.maxEgp !== null
      ? ` · ${prices.minEgp}-${prices.maxEgp} EGP`
      : ''
  return `${'$'.repeat(prices.level)} ${PRICE_WORDS[prices.level]}${range}`
}

// "850 m" below 1 km, "1.2 km" above.
export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
}