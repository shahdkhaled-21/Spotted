import 'leaflet/dist/leaflet.css'
import { MapContainer, TileLayer } from 'react-leaflet'
import { config } from '../config'

// The Leaflet map. Pins are added later, once venues load from the API.
export default function MapView() {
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
    </MapContainer>
  )
}