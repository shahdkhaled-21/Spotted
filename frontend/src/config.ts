// Reads settings from .env (Vite exposes only variables starting with VITE_).
// Falls back to the defaults from the handoff doc if a variable is missing.
const env = import.meta.env

export const config = {
  apiUrl: env.VITE_API_URL ?? 'http://localhost:4000/api',
  useMocks: env.VITE_USE_MOCKS === 'true',
  map: {
    tileUrl: env.VITE_MAP_TILE_URL ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      env.VITE_MAP_ATTRIBUTION ??
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    maxZoom: Number(env.VITE_MAP_MAX_ZOOM ?? 19),
    center: [
      Number(env.VITE_MAP_DEFAULT_LAT ?? 31.2001),
      Number(env.VITE_MAP_DEFAULT_LNG ?? 29.9187),
    ] as [number, number],
    zoom: Number(env.VITE_MAP_DEFAULT_ZOOM ?? 13),
  },
}