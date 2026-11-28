export const VENUE_PHOTO_MAP: Record<number, string> = {
  1: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
  2: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
  3: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
  4: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
  5: 'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=800&q=80',
  6: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
  7: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=800&q=80',
  8: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=800&q=80',
}

export const LOCAL_PLACEHOLDER_PHOTO = '/placeholder-venue.svg'

/**
 * Resolves a reliable image URL for a venue.
 * Backend seed data returns `/placeholders/placeholder.svg` (which hits Vite's SPA fallback
 * on the frontend origin) or `null`; in those cases we fall back to curated venue photos.
 */
export function resolveVenuePhotoUrl(venueId: number, rawUrl?: string | null): string {
  if (rawUrl && !rawUrl.startsWith('/placeholders/')) {
    return rawUrl
  }
  const fallbackIndex = ((Math.max(1, venueId) - 1) % 8) + 1
  return VENUE_PHOTO_MAP[venueId] ?? VENUE_PHOTO_MAP[fallbackIndex] ?? LOCAL_PLACEHOLDER_PHOTO
}
