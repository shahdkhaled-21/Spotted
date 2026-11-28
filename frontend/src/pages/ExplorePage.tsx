import { useEffect, useMemo, useState } from 'react'
import {
  Map as MapIcon,
  ChevronUp,
  Search,
  SlidersHorizontal,
  Navigation,
} from 'lucide-react'
import { getVenues } from '../api/venues'
import MapView from '../components/MapView'
import VenueCard from '../components/VenueCard'
import type { VenueSummary } from '../types/venue'
import { useUserLocation } from '../hooks/useUserLocation'
import { useThemeLanguage } from '../context/themeLanguageState'
import { translateCategory } from '../context/translations'

export default function ExplorePage() {
  const userLoc = useUserLocation()
  const { t, language, isRtl } = useThemeLanguage()
  const [venues, setVenues] = useState<VenueSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  // Map state
  const [mapExpanded, setMapExpanded] = useState(true)

  // Filter state
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Places')
  const [openNowOnly, setOpenNowOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState<number | null>(null)

  useEffect(() => {
    getVenues()
      .then((res) => setVenues(res.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  // Derive unique categories
  const categories = useMemo(() => {
    const set = new Set<string>()
    venues.forEach((v) => {
      if (v.category) set.add(v.category)
    })
    return ['All Places', ...Array.from(set)]
  }, [venues])

  // Client-side filtering logic
  const filteredVenues = useMemo(() => {
    return venues.filter((v) => {
      // 1. Text search
      if (search.trim()) {
        const query = search.toLowerCase()
        const matchName = v.name.toLowerCase().includes(query)
        const matchCategory = v.category.toLowerCase().includes(query)
        if (!matchName && !matchCategory) return false
      }

      // 2. Category
      if (selectedCategory !== 'All Places' && v.category !== selectedCategory) {
        return false
      }

      // 3. Open Now
      if (openNowOnly && !v.openNow) {
        return false
      }

      // 4. Max Price
      if (maxPrice !== null && (v.priceLevel === null || v.priceLevel > maxPrice)) {
        return false
      }

      return true
    })
  }, [venues, search, selectedCategory, openNowOnly, maxPrice])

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
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('exploreSubtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMapExpanded(!mapExpanded)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold shadow-2xs transition-colors self-start sm:self-auto cursor-pointer"
        >
          <MapIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>{mapExpanded ? t('collapseMap') : t('showMap')}</span>
          {mapExpanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : null}
        </button>
      </div>

      {/* ── 2. Collapsible Panoramic Canvas Leaflet Map (Sub-variant 1A) ── */}
      {mapExpanded && (
        <div
          id="alexandria-map-banner"
          className="relative scroll-mt-20 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs bg-white dark:bg-slate-900 p-1 animate-in fade-in transition-all"
        >
          <div className="relative h-72 sm:h-80 w-full rounded-xl overflow-hidden">
            <MapView
              venues={filteredVenues}
              selectedId={selectedId}
              onSelect={handleSelectFromMap}
              userLocation={
                userLoc.latitude && userLoc.longitude
                  ? { latitude: userLoc.latitude, longitude: userLoc.longitude }
                  : null
              }
            />

            {/* Overlaid Map Pill Header */}
            <div className="absolute top-3 start-3 z-[10] pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-slate-200 dark:border-slate-800 rounded-full text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200 shadow-sm pointer-events-auto">
                <Navigation className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                <span>{t('coastalPins')} ({filteredVenues.length})</span>
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-mono text-slate-400 dark:text-slate-500 bg-slate-50/50 dark:bg-slate-900/50 rounded-b-xl">
            <span>{t('mapFooterTip')}</span>
            <span>CARTO · OpenStreetMap</span>
          </div>
        </div>
      )}

      {/* ── 3. Unified Docked Search & Filter Command Bar ── */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-4 shadow-xs space-y-3 transition-colors">
        {/* Search Input and Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full ps-10 pe-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs placeholder:text-slate-400 dark:placeholder:text-slate-500 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 transition-all font-medium"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute end-3 top-2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-semibold cursor-pointer"
              >
                {t('clear')}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Open Now Toggle Pill */}
            <button
              type="button"
              onClick={() => setOpenNowOnly(!openNowOnly)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                openNowOnly
                  ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 shadow-2xs'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  openNowOnly ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              />
              <span>{t('openNow')}</span>
            </button>

            {/* Price Filter Toggle (cycles null -> 1 -> 2 -> 3 -> null) */}
            <button
              type="button"
              onClick={() => {
                const nextPrice = maxPrice === null ? 1 : maxPrice === 3 ? null : maxPrice + 1
                setMaxPrice(nextPrice)
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                maxPrice !== null
                  ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800 shadow-2xs'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{maxPrice !== null ? `${t('price')}: ≤ £${'£'.repeat(maxPrice - 1)}` : t('anyPrice')}</span>
            </button>
          </div>
        </div>

        {/* Horizontal Category Pill Scroller */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            {categories.map((cat) => {
              const isAll = cat === 'All Places'
              const label = isAll ? (isRtl ? 'كل الأماكن' : 'All Places') : translateCategory(cat, language)
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-indigo-700 text-white shadow-2xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-transparent'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>

          <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
            {filteredVenues.length} {t('of')} {venues.length} {t('places')}
          </div>
        </div>
      </div>

      {/* ── 4. Spacious 3-Column Venue Grid ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t('verifiedDirectory')}
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {t('showing')} {filteredVenues.length} {filteredVenues.length === 1 ? t('result') : t('results')}
          </span>
        </div>

        {loading && (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">{t('loadingPlaces')}</p>
          </div>
        )}

        {error && (
          <div role="alert" className="p-4 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        {!loading && filteredVenues.length === 0 && (
          <div className="p-10 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{t('noVenuesMatch')}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">{t('tryClearing')}</p>
            <button
              onClick={() => {
                setSearch('')
                setSelectedCategory('All Places')
                setOpenNowOnly(false)
                setMaxPrice(null)
              }}
              className="mt-2 px-3.5 py-1.5 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors cursor-pointer"
            >
              {t('resetAllFilters')}
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVenues.map((venue) => (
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
  )
}
