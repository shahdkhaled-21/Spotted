import { divIcon } from 'leaflet'

// Helper to return inline SVG icons for categories
function getCategoryIconSvg(category: string): string {
  const c = category.toLowerCase()
  if (c.includes('cafe') || c.includes('coffee')) {
    // Coffee cup
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h12Z"/><path d="M6 2v2"/><path d="M17 10h1a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3h-1"/></svg>`
  }
  if (c.includes('study') || c.includes('workspace') || c.includes('hub')) {
    // Book
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`
  }
  if (c.includes('restaurant') || c.includes('food') || c.includes('diner')) {
    // Utensils
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"/><path d="m2.1 21.8 6.4-6.3"/><path d="m19 5-7 7"/></svg>`
  }
  if (c.includes('dessert') || c.includes('bakery') || c.includes('cake')) {
    // Cake / sweet
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/></svg>`
  }
  // Default map pin dot / star
  return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`
}

// Option C: Floating Coastal Disc Tokens
export function venuePinIcon(selected: boolean, category = 'Cafe') {
  const size = selected ? 38 : 30
  const iconSvg = getCategoryIconSvg(category)

  const html = selected
    ? `
      <div style="
        position: relative;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: #4338ca;
        color: #ffffff;
        border: 3px solid #ffffff;
        box-shadow: 0 4px 14px rgba(67, 56, 202, 0.5), 0 1px 3px rgba(0,0,0,0.25);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transform: scale(1.08);
        transition: all 0.15s ease;
      ">
        ${iconSvg}
      </div>
    `
    : `
      <div style="
        position: relative;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: #ffffff;
        color: #4f46e5;
        border: 2px solid #4f46e5;
        box-shadow: 0 2px 8px rgba(79, 70, 229, 0.25), 0 1px 3px rgba(0,0,0,0.12);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      ">
        ${iconSvg}
      </div>
    `

  return divIcon({
    className: 'custom-coastal-disc-pin',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

// Dedicated user location marker: Pulsing blue beacon / radar dot
export function userLocationPinIcon() {
  const size = 26
  const html = `
    <div style="
      position: relative;
      width: 26px;
      height: 26px;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <!-- Outer expanding pulse ring -->
      <div style="
        position: absolute;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: rgba(59, 130, 246, 0.35);
        animation: userPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
      "></div>

      <!-- Inner glowing blue marker dot with crisp white border -->
      <div style="
        position: relative;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #2563eb;
        border: 2.5px solid #ffffff;
        box-shadow: 0 0 10px rgba(37, 99, 235, 0.65), 0 2px 4px rgba(0,0,0,0.3);
      "></div>
    </div>
    <style>
      @keyframes userPing {
        0% { transform: scale(0.8); opacity: 0.9; }
        70%, 100% { transform: scale(2.2); opacity: 0; }
      }
    </style>
  `

  return divIcon({
    className: 'custom-user-location-pin',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}
