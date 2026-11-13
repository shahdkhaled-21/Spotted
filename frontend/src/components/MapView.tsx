import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import { config } from '../config'
import type { VenueSummary } from '../types/venue'
import { venuePinIcon } from './venuePin'

// Created once, so the pins are not rebuilt on every render.
const PIN = venuePinIcon(false)
const SELECTED_PIN = venuePinIcon(true)

interface Props {
  venues?: VenueSummary[]
  selectedId?: number | null
  onSelect?: (id: number) => void
}

export default function MapView({ venues = [], selectedId = null, onSelect }: Props) {
  return (
    <MapContainer
      center={config.map.center}
      zoom={config.map.zoom}
      className="h-[60vh] w-full rounded-md"
    >
      {/* The attribution text appears in Leaflet's built-in control at the bottom-right. */}
      <TileLayer
        url={config.map.tileUrl}
        attribution={config.map.attribution}
        maxZoom={config.map.maxZoom}
      />

      {venues.map((venue) => (
        <Marker
          key={venue.id}
          position={[venue.location.latitude, venue.location.longitude]}
          icon={venue.id === selectedId ? SELECTED_PIN : PIN}
          zIndexOffset={venue.id === selectedId ? 1000 : 0} // the selected pin draws on top
          title={venue.name} // tooltip on hover, also read by screen readers
          alt={venue.name}
          keyboard // pins can be focused with Tab and selected with Enter
          eventHandlers={{ click: () => onSelect?.(venue.id) }}
        />
      ))}
    </MapContainer>
  )
}