import { useEffect } from 'react'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer, ZoomControl, useMap } from 'react-leaflet'
import { config } from '../config'
import type { VenueSummary } from '../types/venue'
import { venuePinIcon, userLocationPinIcon } from './venuePin'

const USER_PIN = userLocationPinIcon()

interface Props {
  venues?: VenueSummary[]
  selectedId?: number | null
  onSelect?: (id: number) => void
  userLocation?: { latitude: number; longitude: number } | null
}

// Controller component to automatically pan and zoom to selected venue pin or user location changes
function MapPanController({
  venues,
  selectedId,
  userLocation,
}: {
  venues: VenueSummary[]
  selectedId?: number | null
  userLocation?: { latitude: number; longitude: number } | null
}) {
  const map = useMap()

  // Pan when venue is selected
  useEffect(() => {
    if (!selectedId) return
    const size = map.getSize()
    if (!size.x || !size.y) return
    const target = venues.find((v) => v.id === selectedId)
    if (
      target &&
      Number.isFinite(target.location.latitude) &&
      Number.isFinite(target.location.longitude)
    ) {
      map.flyTo([target.location.latitude, target.location.longitude], 16, {
        animate: true,
        duration: 1.2,
      })
    }
  }, [selectedId, venues, map])

  // Pan whenever the user location changes (district pick or GPS reset)
  // Uses a stable key built from the coords so it fires on every real change
  const locKey = userLocation
    ? `${userLocation.latitude.toFixed(4)},${userLocation.longitude.toFixed(4)}`
    : null

  useEffect(() => {
    if (!locKey || !userLocation) return
    const size = map.getSize()
    if (!size.x || !size.y) return
    if (!Number.isFinite(userLocation.latitude) || !Number.isFinite(userLocation.longitude)) return
    map.flyTo([userLocation.latitude, userLocation.longitude], 14, {
      animate: true,
      duration: 1.2,
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locKey, map])

  return null
}

export default function MapView({
  venues = [],
  selectedId = null,
  onSelect,
  userLocation = null,
}: Props) {
  const tileUrl = config.map.tileUrl
  const tileAttribution = config.map.attribution

  const initialCenter: [number, number] = userLocation
    ? [userLocation.latitude, userLocation.longitude]
    : config.map.center

  return (
    <MapContainer
      center={initialCenter}
      zoom={config.map.zoom}
      minZoom={10}
      maxZoom={18}
      zoomControl={false}
      className="h-full w-full rounded-xl z-0"
    >
      <ZoomControl position="bottomright" />
      <TileLayer
        key={tileUrl}
        url={tileUrl}
        attribution={tileAttribution}
        maxNativeZoom={18}
        maxZoom={18}
      />

      <MapPanController
        venues={venues}
        selectedId={selectedId}
        userLocation={userLocation}
      />

      {/* User's Current Location Marker (Pulse Beacon) */}
      {userLocation && (
        <Marker
          position={[userLocation.latitude, userLocation.longitude]}
          icon={USER_PIN}
          zIndexOffset={2000}
          title="Your Location"
          alt="Your Location"
        />
      )}

      {venues.map((venue) => (
        <Marker
          key={venue.id}
          position={[venue.location.latitude, venue.location.longitude]}
          icon={venuePinIcon(venue.id === selectedId, venue.category)}
          zIndexOffset={venue.id === selectedId ? 1000 : 0}
          title={venue.name}
          alt={venue.name}
          keyboard
          eventHandlers={{ click: () => onSelect?.(venue.id) }}
        />
      ))}
    </MapContainer>
  )
}
