import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getVenues } from '../api/venues'
import DataQualityBadge from '../components/DataQualityBadge'
import MapView from '../components/MapView'
import type { VenueSummary } from '../types/venue'

// "$" to "$$$$" for price levels 1 to 4.
const dollars = (level: number) => '$'.repeat(level)

export default function ExplorePage() {
  const [venues, setVenues] = useState<VenueSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  // Load the venue list once, when the page opens.
  useEffect(() => {
    getVenues()
      .then((response) => setVenues(response.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Explore</h1>
      <MapView venues={venues} selectedId={selectedId} onSelect={setSelectedId} />

      <h2 className="mb-2 mt-6 text-xl font-bold">Places ({venues.length})</h2>
      {loading && <p>Loading places...</p>}
      {error && <p role="alert">{error}</p>}
      <ul className="space-y-2">
        {venues.map((venue) => (
          <li key={venue.id} className="rounded-md border border-gray-200 p-3">
            <Link to={`/place/${venue.id}`} className="font-bold text-green-800 underline">
              {venue.name}
            </Link>
            <p className="text-sm text-gray-700">
              {venue.category}
              {venue.priceLevel ? ` · ${dollars(venue.priceLevel)}` : ' · Price not available'}
            </p>
            <DataQualityBadge label={venue.priceQuality} size="compact" />
          </li>
        ))}
      </ul>
    </div>
  )
}