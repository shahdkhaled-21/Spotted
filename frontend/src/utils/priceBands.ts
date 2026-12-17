// PLACEHOLDER price bands (EGP). Not verified data.
// Replace with the real definition from docs/api-contract.md once the team confirms it.
export const PRICE_BANDS: Record<1 | 2 | 3 | 4, { min: number; max: number | null }> = {
  1: { min: 0, max: 50 },
  2: { min: 50, max: 140 },
  3: { min: 140, max: 300 },
  4: { min: 300, max: null },
}

export function priceBandLabel(level: 1 | 2 | 3 | 4, lang: 'en' | 'ar'): string {
  const { min, max } = PRICE_BANDS[level]
  if (lang === 'ar') {
    if (min === 0) return `حتى ${max} جنيه`
    if (max === null) return `أكثر من ${min} جنيه`
    return `من ${min} إلى ${max} جنيه`
  }
  if (min === 0) return `Up to ${max} EGP`
  if (max === null) return `Over ${min} EGP`
  return `${min} to ${max} EGP`
}
