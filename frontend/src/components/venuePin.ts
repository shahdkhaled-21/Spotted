import { divIcon } from 'leaflet'

// A round map pin made of plain HTML. The selected pin is bigger and has a
// thicker dark ring, so selection never depends on colour alone.
export function venuePinIcon(selected: boolean) {
  const size = selected ? 36 : 26
  const style = [
    `width:${size}px`,
    `height:${size}px`,
    'border-radius:50%',
    `background:${selected ? '#14532d' : '#166534'}`, // green-900 / green-800
    `border:${selected ? 4 : 2}px solid white`,
    `box-shadow:0 0 0 ${selected ? 3 : 1}px #14532d, 0 2px 4px rgba(0,0,0,.4)`,
  ].join(';')

  return divIcon({
    className: '', // removes Leaflet's default white square behind custom icons
    html: `<div style="${style}"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2], // the circle's centre sits on the venue's coordinates
  })
}