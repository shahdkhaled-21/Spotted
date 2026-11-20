import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ApiRequestError } from '../api/client'
import { getVenue } from '../api/venues'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import InfoGroup from '../components/InfoGroup'
import LoadingSkeleton from '../components/LoadingSkeleton'
import type { Photo, VenueDetail } from '../types/venue'
import { dayName, formatHours, formatPrice } from '../utils/format'
import { formatRelative } from '../utils/time'

const PLACEHOLDER_SRC = '/placeholder-venue.svg' // lives in frontend/public/
const CROWD_TEXT = { quiet: 'Quiet', moderate: 'Moderate', busy: 'Busy' }

// The result is stored with the id it belongs to, so the page is "loading"
// whenever the URL's id differs from the id of the data it holds.
interface Result {
  id: number
  venue: VenueDetail | null
  error: string | null
  notFound: boolean
}

// Weekday (0 = Sunday) in Cairo, whatever time zone the browser is in.
function cairoWeekday(now: Date = new Date()): number {
  const name = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    weekday: 'short',
  }).format(now)
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(name)
}

// "Now" wording is only used when the hours are verified.
function openNowText(venue: VenueDetail): string {
  if (venue.openNow === null) return "Can't tell if it is open"
  const sure = venue.openingHours.quality === 'verified'
  if (venue.openNow) return sure ? 'Open now' : 'Likely open'
  return sure ? 'Closed now' : 'Likely closed'
}

function PhotoImage({ photo, name, className }: { photo: Photo; name: string; className: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <img
      src={photo.url}
      alt={photo.caption ?? `Photo of ${name}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  )
}

function Hero({ venue }: { venue: VenueDetail }) {
  const first = venue.photos.value?.[0] ?? null
  const [failed, setFailed] = useState(false)
  const showReal = first !== null && !failed

  return (
    <figure className="overflow-hidden rounded-2xl bg-gray-100 ring-1 ring-gray-200">
      <img
        src={showReal ? first.url : PLACEHOLDER_SRC}
        alt={showReal ? (first.caption ?? `Photo of ${venue.name}`) : ''}
        onError={() => setFailed(true)}
        className="aspect-video w-full object-cover"
      />
      {!showReal && (
        <figcaption className="px-4 py-2 text-sm text-gray-700">
          Photos are not available for this place.
        </figcaption>
      )}
    </figure>
  )
}

export default function PlaceProfilePage() {
  const id = Number(useParams().id)
  const location = useLocation()
  const [result, setResult] = useState<Result | null>(null)
  const [attempt, setAttempt] = useState(0)

  // Explore passes its URL (with the filters) as link state: <Link state={{ from }}>.
  // Without it, the button goes to plain Explore.
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const invalidId = !Number.isInteger(id) || id < 1

  useEffect(() => {
    if (invalidId) return
    let cancelled = false
    getVenue(id)
      .then((venue) => {
        if (!cancelled) setResult({ id, venue, error: null, notFound: false })
      })
      .catch((e: Error) => {
        if (cancelled) return
        const notFound = e instanceof ApiRequestError && e.status === 404
        setResult({ id, venue: null, error: e.message, notFound })
      })
    return () => {
      cancelled = true
    }
  }, [id, invalidId, attempt])

  const venue = result?.venue ?? null

  useEffect(() => {
    if (!venue) return
    const previous = document.title
    document.title = `${venue.name} | Spotted`
    return () => {
      document.title = previous
    }
  }, [venue])

  const retry = () => {
    setResult(null)
    setAttempt((a) => a + 1)
  }

  const backLink = (
    <Link
      to={from}
      className="inline-flex min-h-11 items-center rounded text-sm font-medium text-green-800 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
    >
      Back to results
    </Link>
  )

  const notFoundState = (
    <EmptyState
      variant="search"
      title="We could not find that place"
      message="It may have been removed, or the link is wrong."
    />
  )

  const loading = !invalidId && result?.id !== id
  const today = cairoWeekday()

  return (
    <div className="mx-auto max-w-3xl">
      {backLink}

      {invalidId && notFoundState}

      {loading && <LoadingSkeleton variant="profile" label="Loading place" className="mt-2" />}

      {!loading && result?.notFound && notFoundState}

      {!loading && result?.error && !result.notFound && (
        <ErrorState
          title="We could not load this place"
          message={result.error}
          onRetry={retry}
          size="inline"
        />
      )}

      {!loading && venue && (
        <article className="mt-2 flex flex-col gap-4">
          <Hero venue={venue} />

          <header>
            <h1 className="text-2xl font-bold text-gray-900">{venue.name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-gray-700">
              <span>{venue.category}</span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-sm font-medium ${
                  venue.openNow === null
                    ? 'border-gray-300 bg-gray-50 text-gray-700'
                    : venue.openNow
                      ? 'border-green-700 bg-green-50 text-green-900'
                      : 'border-gray-500 bg-white text-gray-800'
                }`}
              >
                {openNowText(venue)}
              </span>
            </p>
            {venue.description && <p className="mt-2 text-gray-800">{venue.description}</p>}
          </header>

          <div>
            <InfoGroup
              title="Crowd"
              group={venue.crowd}
              render={(c) => (
                <div>
                  <p>
                    {CROWD_TEXT[c.level]} · reported {formatRelative(c.reportedAt)}
                    {c.isStale && (
                      <span className="ml-2 rounded border border-red-800 bg-red-50 px-2 py-0.5 text-sm font-medium text-red-900">
                        Out of date
                      </span>
                    )}
                  </p>
                  {c.isStale && (
                    <p className="mt-1 text-sm text-gray-600">
                      This report is old and may no longer match the place today.
                    </p>
                  )}
                </div>
              )}
            />

            <InfoGroup title="Address" group={venue.address} render={(a) => <p>{a}</p>} />

            <InfoGroup
              title="Opening hours"
              group={venue.openingHours}
              render={(hours) => (
                <table className="w-full max-w-sm border-collapse text-left">
                  <caption className="sr-only">Opening hours by day, Cairo time</caption>
                  <tbody>
                    {hours.map((h) => {
                      const isToday = h.weekday === today
                      return (
                        <tr
                          key={h.weekday}
                          className={isToday ? 'bg-green-50 font-semibold text-gray-900' : ''}
                          aria-current={isToday ? 'date' : undefined}
                        >
                          <th scope="row" className="py-1 pr-3 pl-1 font-[inherit]">
                            {dayName(h.weekday)}
                            {isToday && <span className="ml-1 text-sm font-medium">(today)</span>}
                          </th>
                          <td className="py-1 pr-1">{formatHours(h)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            />

            <InfoGroup title="Prices" group={venue.prices} render={(p) => <p>{formatPrice(p)}</p>} />

            <InfoGroup
              title="Amenities"
              group={venue.amenities}
              render={(list) =>
                list.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {list.map((a) => (
                      <li
                        key={a}
                        className="rounded-full border border-gray-300 bg-white px-3 py-1 text-sm text-gray-800"
                      >
                        {a}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No amenities listed</p>
                )
              }
            />

            <InfoGroup
              title="Contact"
              group={venue.contact}
              render={(c) => (
                <p className="flex flex-wrap items-center gap-x-3">
                  {c.phone ? (
                    <a
                      href={`tel:${c.phone.replace(/\s+/g, '')}`}
                      className="inline-flex min-h-11 items-center text-green-800 underline"
                    >
                      {c.phone}
                    </a>
                  ) : (
                    <span>No phone listed</span>
                  )}
                  {c.website && (
                    <a
                      href={c.website}
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center text-green-800 underline"
                    >
                      Website
                    </a>
                  )}
                </p>
              )}
            />

            <InfoGroup
              title="Photos"
              group={venue.photos}
              render={(photos) =>
                photos.length > 0 ? (
                  <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {photos.map((photo) => (
                      <li key={photo.url}>
                        <PhotoImage
                          photo={photo}
                          name={venue.name}
                          className="aspect-square w-full rounded-lg object-cover"
                        />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No photos yet</p>
                )
              }
            />
          </div>
        </article>
      )}
    </div>
  )
}
