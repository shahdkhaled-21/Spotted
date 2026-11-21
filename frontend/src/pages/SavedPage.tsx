import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bookmark,
  MapPin,
  Trash2,
  Share2,
  Scale,
  Navigation,
  Sparkles,
  Check,
  Search,
  ArrowRight,
  Compass,
  Map as MapIcon,
  List as ListIcon,
} from 'lucide-react'
import { getVenues } from '../api/venues'
import type { VenueSummary } from '../types/venue'
import {
  getSavedIds,
  removeSaved,
  clearAllSaved,
  getSavedNotes,
  setSavedNote,
} from '../utils/savedStorage'
import { addToCompare, isInCompare, removeFromCompare } from '../utils/compareStorage'
import { getGoogleMapsUrl, formatDistance } from '../utils/format'
import { useUserLocation } from '../hooks/useUserLocation'
import MapView from '../components/MapView'
import { useThemeLanguage, translateCategory, translateDistrict } from '../context/ThemeLanguageContext'

// Curated photos matching VenueCard
const VENUE_PHOTO_MAP: Record<number, string> = {
  1: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80',
  2: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80',
  3: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
  4: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80',
  5: 'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=600&q=80',
  6: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
  7: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=600&q=80',
  8: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=600&q=80',
}

const VENUE_DISTRICTS: Record<number, string> = {
  1: 'Sidi Gaber',
  2: 'Downtown Fouad',
  3: 'Stanley Bay',
  4: 'Montaza Corniche',
  5: 'Smouha',
  6: 'Mansheya',
  7: 'Roushdy',
  8: 'Bahary (Citadel)',
}

export default function SavedPage() {
  const { t, language, isRtl } = useThemeLanguage()
  const navigate = useNavigate()
  const userLoc = useUserLocation()

  const [allVenues, setAllVenues] = useState<VenueSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [savedIds, setSavedIds] = useState<number[]>(() => getSavedIds())
  const [notes, setNotes] = useState<Record<number, string>>(() => getSavedNotes())
  const [selectedId, setSelectedId] = useState<number | null>(null)

  // Filters & State
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Places')
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null)
  const [tempNote, setTempNote] = useState('')
  const [copiedLink, setCopiedLink] = useState(false)
  const [mobileTab, setMobileTab] = useState<'list' | 'map'>('list')
  const [, setCompareTick] = useState(0)

  // Load venues list
  useEffect(() => {
    getVenues()
      .then((res) => {
        setAllVenues(res.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Listen for storage updates
  useEffect(() => {
    const handleSavedSync = () => {
      setSavedIds(getSavedIds())
    }
    const handleNotesSync = () => {
      setNotes(getSavedNotes())
    }
    const handleCompareSync = () => {
      setCompareTick((t) => t + 1)
    }

    window.addEventListener('saved-updated', handleSavedSync)
    window.addEventListener('saved-notes-updated', handleNotesSync)
    window.addEventListener('compare-updated', handleCompareSync)

    return () => {
      window.removeEventListener('saved-updated', handleSavedSync)
      window.removeEventListener('saved-notes-updated', handleNotesSync)
      window.removeEventListener('compare-updated', handleCompareSync)
    }
  }, [])

  // Filter saved venue list
  const savedVenues = useMemo(() => {
    return allVenues.filter((v) => savedIds.includes(v.id))
  }, [allVenues, savedIds])

  // Derive categories from saved venues
  const categories = useMemo(() => {
    const set = new Set<string>()
    savedVenues.forEach((v) => {
      if (v.category) set.add(v.category)
    })
    return ['All Places', ...Array.from(set)]
  }, [savedVenues])

  // Filtered list based on search and category
  const filteredVenues = useMemo(() => {
    return savedVenues.filter((v) => {
      if (selectedCategory !== 'All Places' && v.category !== selectedCategory) {
        return false
      }
      if (search.trim()) {
        const q = search.toLowerCase()
        const matchName = v.name.toLowerCase().includes(q)
        const matchDistrict = (VENUE_DISTRICTS[v.id] || '').toLowerCase().includes(q)
        const matchNote = notes[v.id]?.toLowerCase().includes(q)
        if (!matchName && !matchDistrict && !matchNote) return false
      }
      return true
    })
  }, [savedVenues, selectedCategory, search, notes])

  // Handlers
  const handleRemove = (id: number) => {
    removeSaved(id)
    if (selectedId === id) setSelectedId(null)
  }

  const handleClearAll = () => {
    if (
      window.confirm(
        isRtl
          ? 'هل أنت متأكد من رغبتك في حذف جميع الأماكن المحفوظة من حقيبتك؟'
          : 'Are you sure you want to remove all saved places from your binder?'
      )
    ) {
      clearAllSaved()
      setSelectedId(null)
    }
  }

  const handleSaveNote = (id: number) => {
    setSavedNote(id, tempNote)
    setEditingNoteId(null)
  }

  const handleShare = () => {
    const shareText = `Check out my saved Alexandria places on Spotted: ${savedVenues
      .map((v) => v.name)
      .join(', ')}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).then(() => {
        setCopiedLink(true)
        setTimeout(() => setCopiedLink(false), 2000)
      })
    }
  }

  const handleToggleCompare = (id: number) => {
    if (isInCompare(id)) {
      removeFromCompare(id)
    } else {
      const res = addToCompare(id)
      if (!res.success) {
        alert(res.message)
      }
    }
    setCompareTick((t) => t + 1)
  }

  const handleCardClick = (id: number) => {
    setSelectedId(id)
    if (mobileTab === 'list' && window.innerWidth < 1024) {
      setMobileTab('map')
    }
  }

  const handleMapPinSelect = (id: number) => {
    setSelectedId(id)
    const el = document.getElementById(`saved-card-${id}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }

  // ── EMPTY STATE ──
  if (!loading && savedIds.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center space-y-6 font-sans">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-sm">
          <Bookmark className="w-9 h-9 text-indigo-600 dark:text-indigo-400 fill-indigo-100 dark:fill-indigo-950" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            {t('emptyBinderTitle')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            {t('emptyBinderDesc')}
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="px-5 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-all active:scale-98 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>{t('exploreAlexPlaces')}</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-20 font-sans">
      {/* ── 1. Header Bar with Collection Title & Action Buttons ── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
              <Bookmark className="w-4 h-4 fill-indigo-600 text-indigo-600 dark:text-indigo-400 dark:fill-indigo-400" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
              {t('savedPlacesPocketBinder')}
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-mono font-bold">
              {savedVenues.length} {savedVenues.length === 1 ? t('placeSingular') : t('placePlural')}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t('savedPlacesSubtitle')}
          </p>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleShare}
            className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Share2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            )}
            <span>{copiedLink ? t('linkCopied') : t('shareCollection')}</span>
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 rounded-lg text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t('clearAll')}</span>
          </button>
        </div>
      </div>

      {/* ── 2. Search & Category Command Row ── */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-3 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchSavedPlaceholder')}
            className="w-full ps-9 pe-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 font-medium"
          />
        </div>

        {/* Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          {categories.map((cat) => {
            const isAll = cat === 'All Places'
            const label = isAll ? (isRtl ? t('allPlaces') : 'All Places') : translateCategory(cat, language)
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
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

        {/* Mobile Switcher (List vs Map) */}
        <div className="flex lg:hidden items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0">
          <button
            onClick={() => setMobileTab('list')}
            className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 ${
              mobileTab === 'list' ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-2xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <ListIcon className="w-3 h-3" />
            <span>{t('list')} ({filteredVenues.length})</span>
          </button>
          <button
            onClick={() => setMobileTab('map')}
            className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1 ${
              mobileTab === 'map' ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-2xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <MapIcon className="w-3 h-3" />
            <span>{t('map')}</span>
          </button>
        </div>
      </div>

      {/* ── 3. OPTION C SPLIT-SCREEN LAYOUT: List Left + Map Right ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Scrollable Saved Cards Feed (5 cols on lg) */}
        <div
          className={`lg:col-span-5 space-y-3 lg:max-h-[750px] lg:overflow-y-auto pe-1 ${
            mobileTab === 'list' ? 'block' : 'hidden lg:block'
          }`}
        >
          {filteredVenues.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{t('noSavedMatches')}</p>
              <button
                onClick={() => {
                  setSearch('')
                  setSelectedCategory('All Places')
                }}
                className="mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
              >
                {t('resetFilters')}
              </button>
            </div>
          ) : (
            filteredVenues.map((venue) => {
              const photo = VENUE_PHOTO_MAP[venue.id] || null
              const isSelected = venue.id === selectedId
              const userNote = notes[venue.id] || ''
              const inComp = isInCompare(venue.id)

              return (
                <div
                  key={venue.id}
                  id={`saved-card-${venue.id}`}
                  onClick={() => handleCardClick(venue.id)}
                  className={`bg-white dark:bg-slate-900 rounded-xl border transition-all p-3.5 shadow-2xs cursor-pointer space-y-3 ${
                    isSelected
                      ? 'border-indigo-600 ring-2 ring-indigo-600/20 bg-indigo-50/20 dark:bg-indigo-950/30 shadow-md'
                      : 'border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                  }`}
                >
                  {/* Top: Photo thumbnail + Header details */}
                  <div className="flex items-start gap-3">
                    <div className="relative w-18 h-18 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                      {photo ? (
                        <img src={photo} alt={venue.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                          {t('noPhotoYet')}
                        </div>
                      )}
                      <span className="absolute bottom-1 start-1 px-1.5 py-0.2 rounded bg-black/70 text-white font-mono text-[9px] font-bold">
                        {'£'.repeat(venue.priceLevel || 1)}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 font-mono uppercase tracking-wider">
                          {translateCategory(venue.category, language)}
                        </span>
                        {venue.distanceKm !== undefined && (
                          <span className="text-[10px] font-mono text-slate-400 flex items-center gap-0.5">
                            <Navigation className="w-2.5 h-2.5 text-indigo-600 dark:text-indigo-400" />
                            {formatDistance(venue.distanceKm)}
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate mt-0.5">
                        {venue.name}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>
                          {VENUE_DISTRICTS[venue.id]
                            ? translateDistrict(VENUE_DISTRICTS[venue.id], language)
                            : isRtl
                            ? 'الإسكندرية'
                            : 'Alexandria'}
                        </span>
                      </p>

                      <div className="flex items-center gap-2 mt-1.5 text-[11px]">
                        <span
                          className={`font-bold flex items-center gap-1 ${
                            venue.openNow ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              venue.openNow ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                            }`}
                          />
                          {venue.openNow ? t('openNow') : t('closed')}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-slate-600 dark:text-slate-400 font-mono text-[10px] capitalize">
                          {t('crowdLabel')}: <strong className="text-slate-800 dark:text-slate-200">
                            {venue.crowd?.value?.level ? (venue.crowd.value.level === 'quiet' ? t('crowdQuiet') : venue.crowd.value.level === 'moderate' ? t('crowdModerate') : t('crowdBusy')) : t('crowdModerate')}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Personal Sticky Note Box */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 rounded-lg p-2 text-xs text-amber-950 dark:text-amber-200 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        {t('personalNote')}
                      </span>
                      {editingNoteId !== venue.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(venue.id)
                            setTempNote(userNote)
                          }}
                          className="text-[10px] text-amber-800 dark:text-amber-400 font-bold hover:underline cursor-pointer"
                        >
                          {userNote ? t('edit') : t('addNote')}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSaveNote(venue.id)}
                          className="text-[10px] text-indigo-700 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
                        >
                          {t('save')}
                        </button>
                      )}
                    </div>

                    {editingNoteId === venue.id ? (
                      <textarea
                        value={tempNote}
                        onChange={(e) => setTempNote(e.target.value)}
                        placeholder={t('writePrivateNote')}
                        rows={2}
                        className="w-full p-1.5 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    ) : (
                      <p className="text-xs leading-relaxed italic text-amber-900 dark:text-amber-200">
                        {userNote ? `"${userNote}"` : t('noNoteYet')}
                      </p>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5 text-xs"
                  >
                    <div className="flex items-center gap-1.5">
                      {/* Directions */}
                      <a
                        href={getGoogleMapsUrl(
                          venue.location.latitude,
                          venue.location.longitude,
                          venue.name
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>{t('route')}</span>
                      </a>

                      {/* Compare toggle */}
                      <button
                        type="button"
                        onClick={() => handleToggleCompare(venue.id)}
                        className={`px-2 py-1 rounded-md text-[11px] font-mono font-bold border transition-colors flex items-center gap-1 cursor-pointer ${
                          inComp
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                      >
                        <Scale className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                        <span>{inComp ? t('inCompare') : t('addToCompare')}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/place/${venue.id}`}
                        className="text-[11px] font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-0.5"
                      >
                        <span>{t('viewPlace')}</span>
                        <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleRemove(venue.id)}
                        title={isRtl ? 'إزالة من المحفوظات' : 'Remove from saved'}
                        className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* RIGHT COLUMN: Interactive Leaflet Alexandria Coastline Map (7 cols on lg) */}
        <div
          className={`lg:col-span-7 h-[580px] lg:h-[750px] sticky top-20 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs bg-white dark:bg-slate-900 p-1 ${
            mobileTab === 'map' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="relative h-full w-full rounded-xl overflow-hidden">
            <MapView
              venues={filteredVenues}
              selectedId={selectedId}
              onSelect={handleMapPinSelect}
              userLocation={
                userLoc.latitude && userLoc.longitude
                  ? { latitude: userLoc.latitude, longitude: userLoc.longitude }
                  : null
              }
            />

            {/* Overlaid Map Badge */}
            <div className="absolute top-3 start-3 z-[10] pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-slate-200 dark:border-slate-800 rounded-full text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200 shadow-sm pointer-events-auto">
                <Bookmark className="w-3 h-3 text-indigo-600 dark:text-indigo-400 fill-indigo-600 dark:fill-indigo-400" />
                <span>{t('savedCoastlinePins')} ({filteredVenues.length})</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
