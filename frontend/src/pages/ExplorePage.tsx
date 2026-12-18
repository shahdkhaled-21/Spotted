import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Map as MapIcon,
  ChevronUp,
  SlidersHorizontal,
  Navigation,
  Search,
  MapPin,
  Maximize2,
} from 'lucide-react'
import { getVenues, type VenueQuery } from '../api/venues'
import MapView, { type MapArea } from '../components/MapView'
import VenueCard from '../components/VenueCard'
import FilterPanel, { type ReferencePoint } from '../components/FilterPanel'
import FilterChips from '../components/FilterChips'
import type { VenueSummary } from '../types/venue'
import { useUserLocation } from '../hooks/useUserLocation'
import { useVenueFilters, type VenueFilters } from '../hooks/useVenueFilters'
import { useThemeLanguage } from '../context/themeLanguageState'

import { saveLastExploreUrl } from '../utils/exploreHistory'
import LoadingSkeleton from '../components/LoadingSkeleton'
import { translateDistrict } from '../context/translations'

export default function ExplorePage() {
  const location = useLocation()
  const userLoc = useUserLocation()
  const { t, language } = useThemeLanguage()
  const { filters, setFilters, removeFilter, clearAll, activeFilters, count } = useVenueFilters()
  const [fitAllSignal, setFitAllSignal] = useState(0)

  const [fetchState, setFetchState] = useState<{
    queryKey: string
    venues: VenueSummary[]
    excludedCount: number
    error: string | null
  }>({
    queryKey: '',
    venues: [],
    excludedCount: 0,
    error: null,
  })
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const [mapExpanded, setMapExpanded] = useState(true)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [pendingArea, setPendingArea] = useState<MapArea | null>(null)

  // Remember the current Explore URL (including filters) for "Back to results"
  useEffect(() => {
    saveLastExploreUrl(`${location.pathname}${location.search}`)
  }, [location.pathname, location.search])

  // Debounce text search (300 ms) while keeping other filters immediate
  const [debouncedQ, setDebouncedQ] = useState(filters.q)
  const prevQRef = useRef(filters.q)

  useEffect(() => {
    if (prevQRef.current === filters.q) return
    prevQRef.current = filters.q
    const timer = setTimeout(() => {
      setDebouncedQ(filters.q)
    }, 300)
    return () => clearTimeout(timer)
  }, [filters.q])

  const apiQuery: VenueQuery = useMemo(
    () => ({
      q: debouncedQ,
      category: filters.category,
      priceMin: filters.priceMin,
      priceMax: filters.priceMax,
      amenities: filters.amenities,
      openNow: filters.openNow,
      lat: filters.lat,
      lng: filters.lng,
      maxDistanceKm: filters.maxDistanceKm,
      sort: filters.sort,
    }),
    [
      debouncedQ,
      filters.category,
      filters.priceMin,
      filters.priceMax,
      filters.amenities,
      filters.openNow,
      filters.lat,
      filters.lng,
      filters.maxDistanceKm,
      filters.sort,
    ],
  )

  const currentQueryKey = useMemo(() => JSON.stringify(apiQuery), [apiQuery])

  useEffect(() => {
    const controller = new AbortController()

    getVenues(apiQuery, controller.signal)
      .then((res) => {
        setFetchState({
          queryKey: currentQueryKey,
          venues: res.data,
          excludedCount: res.meta?.excludedForUnavailableHours ?? 0,
          error: null,
        })
        setSelectedId((prev) => (prev !== null && res.data.some((v) => v.id === prev) ? prev : null))
      })
      .catch((e: Error) => {
        if (e.name === 'AbortError') return
        setFetchState((prev) => ({
          ...prev,
          queryKey: currentQueryKey,
          error: e.message,
        }))
      })

    return () => controller.abort()
  }, [apiQuery, currentQueryKey])

  const loading = fetchState.queryKey !== currentQueryKey
  const venues = fetchState.venues
  const excludedCount = fetchState.excludedCount
  const error = fetchState.error

    const referencePoint: ReferencePoint = useMemo(
    () => ({
      lat: userLoc.latitude,
      lng: userLoc.longitude,
      label: userLoc.district ? translateDistrict(userLoc.district, language) : t('alexandriaCenter'),
    }),
    [userLoc.latitude, userLoc.longitude, userLoc.district, language, t],
  )

  const handleSearchThisArea = () => {
    if (!pendingArea) return
    setFilters({
      lat: pendingArea.lat,
      lng: pendingArea.lng,
      maxDistanceKm: pendingArea.radiusKm,
    })
    setPendingArea(null)
  }
   const changeSort = (sort: NonNullable<VenueFilters['sort']>) => {
    if (sort === 'distance') {
      setFilters({ sort, lat: filters.lat ?? referencePoint.lat, lng: filters.lng ?? referencePoint.lng })
    } else {
      setFilters(filters.maxDistanceKm !== undefined ? { sort } : { sort, lat: undefined, lng: undefined })
    }
  }

  // Clicking a pin in the map: scroll down to card in the directory
  const handleSelectFromMap = (id: number) => {
    setSelectedId(id)
    const cardEl = document.getElementById(`venue-card-${id}`)
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  // Clicking a card: expand map (if collapsed), smoothly scroll map to top, and pan map to pin
  const handleSelectFromCard = (id: number) => {
    setSelectedId(id)
    if (!mapExpanded) {
      setMapExpanded(true)
    }
    const mapEl = document.getElementById('alexandria-map-banner')
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20 font-sans">
      {/* ── 1. Top Header Banner & Map Controls ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            {t('exploreAlexandria')}
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold shadow-2xs transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>{t('filtersTitle')}{count > 0 ? ` (${count})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => setMapExpanded(!mapExpanded)}
            className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold shadow-2xs transition-colors cursor-pointer"
          >
            <MapIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>{mapExpanded ? t('collapseMap') : t('showMap')}</span>
            {mapExpanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : null}
          </button>
        </div>
      </div>

      {/* ── 2. Collapsible Panoramic Canvas Leaflet Map ── */}
      {mapExpanded && (
        <div
          id="alexandria-map-banner"
          className="relative isolate scroll-mt-20 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs bg-white dark:bg-slate-900 p-1 animate-in fade-in transition-all"
        >
          <div className="relative h-72 sm:h-80 w-full rounded-xl overflow-hidden">
            <MapView
              venues={venues}
              selectedId={selectedId}
              onSelect={handleSelectFromMap}
              userLocation={{ latitude: userLoc.latitude, longitude: userLoc.longitude }}
              onViewportMoved={setPendingArea}
              fitAllSignal={fitAllSignal}
            />

            {/* Overlaid Map Pill Header */}
            <div className="absolute top-3 start-3 z-[400] pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-slate-200 dark:border-slate-800 rounded-full text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200 shadow-sm pointer-events-auto">
                <Navigation className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                <span>
                  {t('coastalPins')} ({venues.length})
                </span>
              </span>
            </div>

            {/* Search this area button when map moves */}
            {pendingArea && (
              <div className="absolute top-3 end-3 z-[400]">
                <button
                  type="button"
                  onClick={handleSearchThisArea}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-indigo-700 px-4 text-xs font-bold text-white shadow-md hover:bg-indigo-800 cursor-pointer transition-colors"
                >
                  <Search className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('searchThisArea')}</span>
                </button>
              </div>
            )}
                        {/* Zoom out to show every pin */}
            <div className="absolute bottom-3 start-3 z-[400]">
              <button
                type="button"
                onClick={() => setFitAllSignal((n) => n + 1)}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 shadow-md transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <Maximize2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>{t('showAllPlaces')}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/50 rounded-b-xl">
            <span>{t('mapFooterTip')}</span>
            <span>CARTO · OpenStreetMap</span>
          </div>
        </div>
      )}

      {/* ── 3. Filter Sidebar + Results Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
        {/* Filter Panel (always visible on lg+, toggleable on mobile/tablet) */}
        <aside className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:block lg:sticky lg:top-20 space-y-3`}>
            <p className="flex items-start gap-1.5 px-1 text-xs text-slate-600 dark:text-slate-400">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>
                {t('distancesMeasuredFrom')}{' '}
                <strong className="font-bold text-slate-800 dark:text-slate-200">{referencePoint.label}</strong>
            </span>
            </p>
            <FilterPanel
            resultCount={loading ? null : venues.length}
            referencePoint={referencePoint}
            onApply={() => setMobileFiltersOpen(false)}
            />
        </aside>

        {/* Main Results Column */}
        <div className="space-y-4 min-w-0">
        <FilterChips
            activeFilters={activeFilters}
            resultCount={loading ? null : venues.length}
            onRemove={removeFilter}
            onClearAll={clearAll}
            sort={filters.sort}
            canSortByDistance
            onSortChange={changeSort}
          />

                    {filters.openNow && excludedCount > 0 && (
            <p
              role="status"
              className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
            >
              {excludedCount === 1
                ? t('leftOutNoticeOne')
                : t('leftOutNotice').replace('{n}', String(excludedCount))}
            </p>
          )}

                    {loading && venues.length === 0 && (
            <LoadingSkeleton variant="venues" count={6} label={t('loadingPlaces')} />
          )}

          {error && (
            <div
              role="alert"
              className="p-4 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 rounded-xl text-sm font-medium"
            >
              {error}
            </div>
          )}

          {!loading && !error && venues.length === 0 && (
            <div className="p-10 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{t('noVenuesMatch')}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{t('tryClearing')}</p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-2 min-h-[44px] px-4 py-2 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors cursor-pointer"
              >
                {t('resetAllFilters')}
              </button>
            </div>
          )}

            <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 transition-opacity ${loading ? 'opacity-60' : ''}`}>
            {venues.map((venue) => (
              <div key={venue.id} id={`venue-card-${venue.id}`} className="scroll-mt-24">
                <VenueCard
                  venue={venue}
                  selected={venue.id === selectedId}
                  onSelect={handleSelectFromCard}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
