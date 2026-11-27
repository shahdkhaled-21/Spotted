// TEMPORARY version of Shahd's hook (FE-1), written exactly to the interface in section 8.1.
// If hooks/useVenueFilters.ts already exists in the repository, DO NOT copy this file.
import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { PriceLevel } from '../types/venue'

const SORTS = ['distance', 'name', 'price'] as const

export interface VenueFilters {
  q?: string
  category?: string[] // names, match any
  priceMin?: PriceLevel
  priceMax?: PriceLevel
  amenities?: string[] // names, venue must have all
  openNow?: boolean
  lat?: number
  lng?: number
  maxDistanceKm?: number
  sort?: (typeof SORTS)[number]
}

export interface ActiveFilter {
  key: keyof VenueFilters
  label: string
  value?: string
}

const toNumber = (raw: string | null): number | undefined => {
  if (raw === null || raw.trim() === '') return undefined
  const n = Number(raw)
  return Number.isFinite(n) ? n : undefined
}
const toList = (raw: string | null): string[] | undefined => {
  const list = raw ? raw.split(',').filter(Boolean) : []
  return list.length > 0 ? list : undefined
}
const toPrice = (raw: string | null): PriceLevel | undefined => {
  const n = toNumber(raw)
  return n === 1 || n === 2 || n === 3 || n === 4 ? n : undefined
}

// Invalid values are dropped, never thrown.
function parse(params: URLSearchParams): VenueFilters {
  const sort = params.get('sort')
  return {
    q: params.get('q') || undefined,
    category: toList(params.get('category')),
    priceMin: toPrice(params.get('priceMin')),
    priceMax: toPrice(params.get('priceMax')),
    amenities: toList(params.get('amenities')),
    openNow: params.get('openNow') === 'true' ? true : undefined,
    lat: toNumber(params.get('lat')),
    lng: toNumber(params.get('lng')),
    maxDistanceKm: toNumber(params.get('maxDistanceKm')),
    sort: SORTS.find((s) => s === sort),
  }
}

function serialize(filters: VenueFilters): URLSearchParams {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === '' || value === false) continue
    if (Array.isArray(value)) {
      if (value.length > 0) params.set(key, value.join(','))
    } else {
      params.set(key, String(value))
    }
  }
  return params
}

export function useVenueFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parse(searchParams), [searchParams])

  const setFilters = useCallback(
    (patch: Partial<VenueFilters>) => {
      // `undefined` in the patch removes that filter from the URL.
      const onlyText = Object.keys(patch).every((k) => k === 'q')
      setSearchParams(serialize({ ...filters, ...patch }), { replace: onlyText })
    },
    [filters, setSearchParams],
  )

  const activeFilters = useMemo<ActiveFilter[]>(() => {
    const list: ActiveFilter[] = []
    if (filters.q) list.push({ key: 'q', label: `Search: ${filters.q}` })
    filters.category?.forEach((c) => list.push({ key: 'category', label: c, value: c }))
    if (filters.priceMin !== undefined && filters.priceMax !== undefined) {
      const low = '$'.repeat(filters.priceMin)
      const high = '$'.repeat(filters.priceMax)
      list.push({ key: 'priceMin', label: filters.priceMin === filters.priceMax ? low : `${low} to ${high}` })
    }
    filters.amenities?.forEach((a) => list.push({ key: 'amenities', label: a, value: a }))
    if (filters.openNow) list.push({ key: 'openNow', label: 'Open now' })
    if (filters.maxDistanceKm !== undefined) {
      list.push({ key: 'maxDistanceKm', label: `Within ${filters.maxDistanceKm} km` })
    }
    return list
  }, [filters])

  const removeFilter = useCallback(
    (f: ActiveFilter) => {
      if (f.key === 'category') {
        setFilters({ category: (filters.category ?? []).filter((v) => v !== f.value) })
      } else if (f.key === 'amenities') {
        setFilters({ amenities: (filters.amenities ?? []).filter((v) => v !== f.value) })
      } else if (f.key === 'priceMin' || f.key === 'priceMax') {
        setFilters({ priceMin: undefined, priceMax: undefined })
      } else if (f.key === 'maxDistanceKm') {
        // lat and lng stay only when "sort by distance" still needs them.
        setFilters(
          filters.sort === 'distance'
            ? { maxDistanceKm: undefined }
            : { maxDistanceKm: undefined, lat: undefined, lng: undefined },
        )
      } else {
        setFilters({ [f.key]: undefined } as Partial<VenueFilters>)
      }
    },
    [filters, setFilters],
  )

  const clearAll = useCallback(() => setSearchParams(new URLSearchParams()), [setSearchParams])

  return { filters, setFilters, removeFilter, clearAll, activeFilters, count: activeFilters.length }
}
