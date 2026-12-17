import type { PriceLevel } from '../../types/venue'

/**
 * Suggested spend per person for each price level, in EGP.
 * Open decision 6 in the plan: "adjustable in one place". This is that place for the filters.
 * max = null means "no upper limit".
 */
export const PRICE_LEVELS: {
  level: PriceLevel
  symbol: string
  spend: string
  min: number
  max: number | null
}[] = [
  { level: 1, symbol: '$', spend: 'Under 100 EGP', min: 0, max: 100 },
  { level: 2, symbol: '$$', spend: '100 to 250 EGP', min: 100, max: 250 },
  { level: 3, symbol: '$$$', spend: '250 to 500 EGP', min: 250, max: 500 },
  { level: 4, symbol: '$$$$', spend: 'Over 500 EGP', min: 500, max: null },
]

export interface PriceFilterValue {
  priceMin?: PriceLevel
  priceMax?: PriceLevel
}

/** Next range after one price button is pressed. */
export function nextPriceRange(
  pressed: PriceLevel,
  priceMin?: PriceLevel,
  priceMax?: PriceLevel,
): PriceFilterValue {
  if (priceMin === undefined || priceMax === undefined) return { priceMin: pressed, priceMax: pressed }
  if (priceMin === priceMax) {
    if (pressed === priceMin) return { priceMin: undefined, priceMax: undefined }
    return {
      priceMin: Math.min(pressed, priceMin) as PriceLevel,
      priceMax: Math.max(pressed, priceMin) as PriceLevel,
    }
  }
  return { priceMin: pressed, priceMax: pressed } // a range exists: start again
}

export function describePrice(priceMin?: PriceLevel, priceMax?: PriceLevel): string {
  if (priceMin === undefined || priceMax === undefined) {
    return 'Any price. Press a range, or press a second range to widen it.'
  }
  const low = PRICE_LEVELS[priceMin - 1]
  const high = PRICE_LEVELS[priceMax - 1]
  if (priceMin === priceMax) return low.spend
  if (low.min === 0 && high.max === null) return 'Any price'
  if (low.min === 0) return `Up to ${high.max} EGP`
  if (high.max === null) return `Over ${low.min} EGP`
  return `${low.min} to ${high.max} EGP`
}
