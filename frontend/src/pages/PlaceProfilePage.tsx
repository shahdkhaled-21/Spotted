import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getVenue } from '../api/venues'
import type { VenueDetail } from '../types/venue'
import InfoGroup from '../components/InfoGroup'
import { dayName, formatHours, formatPrice } from '../utils/format'
import { formatRelative } from '../utils/time'

// The result is stored together with the id it belongs to, so the page knows it is
// loading whenever the URL's id differs from the id of the data it holds.
interface Result {
  id: number
  venue: VenueDetail | null
  error: string | null
}

const CROWD_TEXT = { quiet: 'Quiet', moderate: 'Moderate', busy: 'Busy' }

// "Now" wording is only used when the hours are verified (handoff doc, section 6).
function openNowText(venue: VenueDetail): string {
  if (venue.openNow === null) return "Can't tell if it is open"
  const sure = venue.openingHours.quality === 'verified'
  if (venue.openNow) return sure ? 'Open now' : 'Likely open'
  return sure ? 'Closed now' : 'Likely closed'
}

export default function PlaceProfilePage() {
  const id = Number(useParams().id)
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    getVenue(id)
      .then((venue) => setResult({ id, venue, error: null }))
      .catch((e: Error) => setResult({ id, venue: null, error: e.message }))
  }, [id])

  const loading = result?.id !== id
  const venue = result?.venue

  return (
    <div>
      <Link to="/" className="inline-flex min-h-11 items-center text-green-800 underline">
        Back to results
      </Link>

      {loading && <p>Loading place...</p>}
      {!loading && result?.error && <p role="alert">{result.error}</p>}

      {!loading && venue && (
        <article>
          <h1 className="text-2xl font-bold">{venue.name}</h1>
          <p className="text-gray-700">
            {venue.category} · {openNowText(venue)}
          </p>
          {venue.description && <p className="mt-2">{venue.description}</p>}
                    <InfoGroup
            title="Crowd"
            group={venue.crowd}
            render={(c) => (
              <p>
                {CROWD_TEXT[c.level]} · reported {formatRelative(c.reportedAt)}
                {c.isStale && (
                  <span className="ml-2 rounded bg-red-100 px-2 py-0.5 text-sm font-medium text-red-800">
                    Out of date
                  </span>
                )}
              </p>
            )}
          />
          <InfoGroup title="Address" group={venue.address} render={(a) => <p>{a}</p>} />
          <InfoGroup
            title="Opening hours"
            group={venue.openingHours}
            render={(hours) => (
              <ul>
                {hours.map((h) => (
                  <li key={h.weekday}>
                    {dayName(h.weekday)}: {formatHours(h)}
                  </li>
                ))}
              </ul>
            )}
          />
          <InfoGroup title="Prices" group={venue.prices} render={(p) => <p>{formatPrice(p)}</p>} />
          <InfoGroup
            title="Amenities"
            group={venue.amenities}
            render={(list) => <p>{list.join(', ')}</p>}
          />
          <InfoGroup
            title="Contact"
            group={venue.contact}
            render={(c) => (
              <p>
                {c.phone ?? 'No phone listed'}
                {c.website && (
                  <>
                    {' · '}
                    <a href={c.website} className="text-green-800 underline" rel="noopener noreferrer">
                      Website
                    </a>
                  </>
                )}
              </p>
            )}
          />
          <InfoGroup
            title="Photos"
            group={venue.photos}
            render={(photos) => (
              <p>{photos.length > 0 ? `${photos.length} photo(s)` : 'No photos yet'}</p>
            )}
          />
        </article>
      )}
    </div>
  )
}