export const LOCAL_PLACEHOLDER_PHOTO = '/placeholder-venue.svg'

/**
 * Returns the venue's own photo, or the local placeholder when the venue has none.
 * No stock photos: a photo is shown only if the data has one.
 */
export function resolveVenuePhotoUrl(_venueId: number, rawUrl?: string | null): string {
  if (rawUrl && !rawUrl.startsWith('/placeholders/')) return rawUrl
  return LOCAL_PLACEHOLDER_PHOTO
}
