import { useSyncExternalStore, useEffect } from 'react'

export interface UserLocation {
  city: string
  district?: string
  latitude: number
  longitude: number
  loading: boolean
  error?: string
  isManual?: boolean
}

// Popular Alexandria key districts for one-click manual selection
export const ALEXANDRIA_DISTRICTS = [
  { city: 'Alexandria', district: 'Sidi Gaber', latitude: 31.218, longitude: 29.944 },
  { city: 'Alexandria', district: 'Stanley Bay', latitude: 31.235, longitude: 29.952 },
  { city: 'Alexandria', district: 'Downtown Fouad', latitude: 31.198, longitude: 29.905 },
  { city: 'Alexandria', district: 'Glim Beach', latitude: 31.244, longitude: 29.967 },
  { city: 'Alexandria', district: 'Smouha', latitude: 31.213, longitude: 29.961 },
  { city: 'Alexandria', district: 'Mansheya', latitude: 31.199, longitude: 29.897 },
  { city: 'Alexandria', district: 'Bahary (Citadel)', latitude: 31.213, longitude: 29.885 },
  { city: 'Alexandria', district: 'Roushdy', latitude: 31.228, longitude: 29.948 },
]

export const DEFAULT_ALEXANDRIA_LOCATION: UserLocation = {
  city: 'Alexandria',
  district: 'Center',
  latitude: 31.2001,
  longitude: 29.9187,
  loading: false,
  isManual: false,
}

const STORAGE_KEY = 'spotted_user_location'

// Shared singleton state so AppHeader, ExplorePage, and ComparePage stay in 100% sync
let currentState: UserLocation = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return { ...JSON.parse(saved), loading: false, isManual: true }
    }
  } catch {
    // fallback
  }
  return { ...DEFAULT_ALEXANDRIA_LOCATION, loading: true }
})()

const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

function updateState(partial: Partial<UserLocation>) {
  currentState = { ...currentState, ...partial }
  notify()
}

function setCustomLocation(newLoc: {
  city: string
  district: string
  latitude: number
  longitude: number
}) {
  const loc: UserLocation = {
    ...newLoc,
    loading: false,
    isManual: true,
    error: undefined,
  }
  currentState = loc
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc))
  } catch {
    // ignore
  }
  notify()
}

function requestGpsLocation() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }

  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    currentState = {
      ...DEFAULT_ALEXANDRIA_LOCATION,
      loading: false,
      isManual: false,
      error: 'Geolocation not supported',
    }
    notify()
    return
  }

  currentState = {
    ...currentState,
    loading: true,
    isManual: false,
    error: undefined,
  }
  notify()

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords
      // Update coordinates immediately so map moves with zero network latency
      currentState = {
        city: 'Alexandria',
        district: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
        latitude,
        longitude,
        loading: false,
        isManual: false,
        error: undefined,
      }
      notify()

      // Reverse geocode asynchronously to display friendly district name
      fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14&addressdetails=1`,
        { headers: { 'Accept-Language': 'en' } }
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data || currentState.isManual) return
          const city =
            data.address?.city || data.address?.town || data.address?.state || 'Alexandria'
          const district =
            data.address?.suburb ||
            data.address?.neighbourhood ||
            data.address?.quarter ||
            'Alexandria'
          updateState({ city, district })
        })
        .catch(() => {
          // ignore geocode failure
        })
    },
    (err) => {
      // Graceful fallback to Alexandria default location on permission denial / timeout
      currentState = {
        ...DEFAULT_ALEXANDRIA_LOCATION,
        loading: false,
        isManual: false,
        error: err.message,
      }
      notify()
    },
    { timeout: 8000, maximumAge: 300000, enableHighAccuracy: true }
  )
}

let initialTriggered = false

export function useUserLocation() {
  const location = useSyncExternalStore(
    (callback) => {
      listeners.add(callback)
      return () => {
        listeners.delete(callback)
      }
    },
    () => currentState
  )

  useEffect(() => {
    if (!initialTriggered && !location.isManual) {
      initialTriggered = true
      requestGpsLocation()
    }
  }, [location.isManual])

  return {
    ...location,
    setCustomLocation,
    resetToGPS: requestGpsLocation,
  }
}
