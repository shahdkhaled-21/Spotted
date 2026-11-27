import type { PriceLevel } from '../../types/venue'

/**
 * Suggested spend per person for each price level, in EGP.
 * Open decision 6 in the plan: "adjustable in one place". This is that place for the filters.
 */
export const PRICE_LEVELS: { level: PriceLevel; symbol: string; spend: string }[] = [
  { level: 1, symbol: '$', spend: 'Under 100 EGP' },
  { level: 2, symbol: '$$', spend: '100 to 250 EGP' },
  { level: 3, symbol: '$$$', spend: '250 to 500 EGP' },
  { level: 4, symbol: '$$$$', spend: 'Over 500 EGP' },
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
    return 'Any price. Press a level, or press a second level for a range.'
  }
  const low = PRICE_LEVELS[priceMin - 1]
  const high = PRICE_LEVELS[priceMax - 1]
  return priceMin === priceMax ? `${low.symbol}: ${low.spend}` : `${low.symbol} to ${high.symbol}`
}
