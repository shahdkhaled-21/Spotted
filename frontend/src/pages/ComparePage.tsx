import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  MapPin,
  Users,
  Check,
  X as XIcon,
  Navigation,
  ArrowRight,
  Trash2,
  Plus,
  Trophy,
  Sparkles,
  Footprints,
  SlidersHorizontal,
} from 'lucide-react'
import { getVenue, getVenues } from '../api/venues'
import { saveComparison } from '../api/account'
import { useAuth } from '../auth/useAuth'
import type { VenueDetail, VenueSummary } from '../types/venue'
import { getGoogleMapsUrl, formatDistance, calculateDistanceKm } from '../utils/format'
import DataQualityBadge from '../components/DataQualityBadge'
import { useUserLocation } from '../hooks/useUserLocation'
import { getCompareIds, removeFromCompare, addToCompare } from '../utils/compareStorage'
import { useThemeLanguage } from '../context/themeLanguageState'
import { translateAmenity, translateCategory, type TranslationKey } from '../context/translations'
import { LOCAL_PLACEHOLDER_PHOTO, resolveVenuePhotoUrl } from '../utils/venuePhoto'
import { getLastExploreUrl } from '../utils/exploreHistory'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const todayIdx = new Date().getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6

function isOpenNow(venue: VenueDetail): boolean | null {
  const hours = venue.openingHours.value
  if (!hours) return null
  const todayEntry = hours.find((h) => h.weekday === todayIdx)
  if (!todayEntry || todayEntry.isClosed) return false
  const { opensAt, closesAt } = todayEntry
  if (!opensAt || !closesAt) return null
  const now = new Date()
  const [oh, om] = opensAt.split(':').map(Number)
  const [ch, cm] = closesAt.split(':').map(Number)
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const openMin = oh * 60 + om
  const closeMin = ch * 60 + cm
  if (closeMin < openMin) return nowMin >= openMin || nowMin < closeMin
  return nowMin >= openMin && nowMin < closeMin
}

function getTodayHoursString(venue: VenueDetail, t: (k: TranslationKey) => string): string {
  const hours = venue.openingHours.value
  if (!hours) return t('hoursUnavailable')
  const todayEntry = hours.find((h) => h.weekday === todayIdx)
  if (!todayEntry || todayEntry.isClosed || !todayEntry.opensAt || !todayEntry.closesAt) {
    return t('closedToday')
  }
  return `${todayEntry.opensAt} - ${todayEntry.closesAt}`
}

function getClosingHourNumber(venue: VenueDetail): number | null {
  const hours = venue.openingHours.value
  if (!hours) return null
  const todayEntry = hours.find((h) => h.weekday === todayIdx)
  if (!todayEntry || todayEntry.isClosed || !todayEntry.closesAt) return null
  const [h, m] = todayEntry.closesAt.split(':').map(Number)
  return h < 6 ? h + 24 + m / 60 : h + m / 60
}

type GoalFilter = 'all' | 'study' | 'coffee' | 'late'

// ─── Venue Selector Modal ─────────────────────────────────────────────────────

function VenueSelectorModal({
  onSelect,
  exclude,
  onClose,
}: {
  onSelect: (v: VenueSummary) => void
  exclude: number[]
  onClose: () => void
}) {
  const { t, language } = useThemeLanguage()
  const [all, setAll] = useState<VenueSummary[]>([])
  useEffect(() => {
    getVenues({ limit: 100 })
      .then((res) => setAll(res.data))
      .catch(() => setAll([]))
  }, [])
  const available = all.filter((v) => !exclude.includes(v.id))
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-bold text-slate-900 dark:text-slate-100 text-base">{t('addPlaceModalTitle')}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <XIcon size={18} />
          </button>
        </div>
        <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
          {available.length === 0 && (
            <li className="px-6 py-10 text-center text-slate-400 text-sm">
              {t('allPlacesAdded')}
            </li>
          )}
          {available.map((v) => (
            <li key={v.id}>
              <button
                onClick={() => {
                  onSelect(v)
                  onClose()
                }}
                className="w-full text-start px-6 py-3.5 hover:bg-indigo-50/60 dark:hover:bg-slate-800/80 transition-colors flex items-start gap-3 group cursor-pointer"
              >
                <div className="p-2 rounded-lg bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors mt-0.5">
                  <MapPin size={15} />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">{v.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {translateCategory(v.category, language)}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

// ─── Main Compare Page ────────────────────────────────────────────────────────

export default function ComparePage() {
  const { t, language } = useThemeLanguage()
  const userLoc = useUserLocation()
  const { status: authStatus } = useAuth()
  const [details, setDetails] = useState<Record<number, VenueDetail>>({})
  const [saveMsg, setSaveMsg] = useState<string | null>(null)

  // Load selected venue IDs strictly from shared compare storage (starts empty if user hasn't added any)
  const [selectedIds, setSelectedIds] = useState<number[]>(() => {
    return getCompareIds()
  })

  // Listen to external compare updates (e.g. from VenueCard buttons)
  useEffect(() => {
    const handleSync = () => {
      setSelectedIds(getCompareIds())
    }
    window.addEventListener('compare-updated', handleSync)
    return () => window.removeEventListener('compare-updated', handleSync)
  }, [])

  // Load each selected venue from the API (one call per venue, at most 3).
  useEffect(() => {
    selectedIds
      .filter((id) => !details[id])
      .forEach((id) => {
        getVenue(id)
          .then((d) => setDetails((prev) => ({ ...prev, [id]: d })))
          .catch(() => {})
      })
  }, [selectedIds, details])

  const venues = useMemo(() => {
    return selectedIds.map((id) => details[id]).filter(Boolean) as VenueDetail[]
  }, [selectedIds, details])

  const [showSelector, setShowSelector] = useState(false)

  // The global AppHeader is sticky at top-0 (z-50) and would cover this page's
  // sticky title bar, so measure it and stick right underneath it instead.
  const [appHeaderH, setAppHeaderH] = useState(0)
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('header.sticky')
    if (!el) return
    const update = () => setAppHeaderH(el.getBoundingClientRect().height)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  async function handleSaveComparison() {
    if (venues.length < 2) {
      setSaveMsg(language === 'ar' ? 'اختر مكانين على الأقل.' : 'Choose at least 2 places first.')
      return
    }
    try {
      await saveComparison(venues.map((v) => v.id))
      window.dispatchEvent(new Event('comparisons-updated'))
      setSaveMsg(language === 'ar' ? 'تم حفظ المقارنة في حسابك.' : 'Comparison saved to your account.')
    } catch {
      setSaveMsg(language === 'ar' ? 'تعذر حفظ المقارنة.' : 'Could not save the comparison.')
    }
  }
  const [activeGoal, setActiveGoal] = useState<GoalFilter>('all')
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false)

  function removeVenue(id: number) {
    const updated = removeFromCompare(id)
    setSelectedIds(updated)
  }

  function handleAddVenue(v: { id: number }) {
    addToCompare(v.id)
    setSelectedIds((prev) => (prev.includes(v.id) ? prev : [...prev, v.id]))
  }

  // Calculate user distances
  const distances = useMemo(() => {
    const map: Record<number, number | null> = {}
    venues.forEach((v) => {
      if (!userLoc.loading && userLoc.latitude && userLoc.longitude) {
        map[v.id] = calculateDistanceKm(
          userLoc.latitude,
          userLoc.longitude,
          v.location.latitude,
          v.location.longitude
        )
      } else {
        map[v.id] = null
      }
    })
    return map
  }, [venues, userLoc])

  // ── 1. Comparative Analysis Engine ──────────────────────────────────────────
  const comparisonData = useMemo(() => {
    if (venues.length === 0) return null

    // Union of all amenities present across ANY of the selected venues
    const allAmenitiesSet = new Set<string>()
    venues.forEach((v) => {
      ;(v.amenities.value ?? []).forEach((a) => allAmenitiesSet.add(a))
    })
    const unionAmenities = Array.from(allAmenitiesSet)

    // Cheapest price level (lowest level wins)
    const validPrices = venues
      .map((v) => ({ id: v.id, level: v.prices.value?.level ?? 999 }))
      .filter((p) => p.level !== 999)
    const minPriceLevel =
      validPrices.length > 0 ? Math.min(...validPrices.map((p) => p.level)) : null
    const cheapestVenueIds = validPrices
      .filter((p) => p.level === minPriceLevel)
      .map((p) => p.id)

    // Quietest crowd level (quiet > moderate > busy)
    const crowdScore: Record<string, number> = { quiet: 1, moderate: 2, busy: 3 }
    const validCrowds = venues
      .map((v) => ({
        id: v.id,
        score: v.crowd.value ? crowdScore[v.crowd.value.level] ?? 99 : 99,
      }))
      .filter((c) => c.score !== 99)
    const minCrowdScore =
      validCrowds.length > 0 ? Math.min(...validCrowds.map((c) => c.score)) : null
    const quietestVenueIds = validCrowds
      .filter((c) => c.score === minCrowdScore)
      .map((c) => c.id)

    // Open Latest (latest closing time)
    const validHours = venues
      .map((v) => ({ id: v.id, closeHour: getClosingHourNumber(v) }))
      .filter((h) => h.closeHour !== null) as { id: number; closeHour: number }[]
    const maxCloseHour =
      validHours.length > 0 ? Math.max(...validHours.map((h) => h.closeHour)) : null
    const latestVenueIds = validHours
      .filter((h) => h.closeHour === maxCloseHour)
      .map((h) => h.id)

    // Nearest venue to current location
    const validDistances = Object.entries(distances)
      .map(([id, d]) => ({ id: Number(id), dist: d }))
      .filter((d) => d.dist !== null) as { id: number; dist: number }[]
    const minDistance =
      validDistances.length > 0 ? Math.min(...validDistances.map((d) => d.dist)) : null
    const nearestVenueIds = validDistances
      .filter((d) => d.dist === minDistance)
      .map((d) => d.id)

    // Most Amenities
    const amenityCounts = venues.map((v) => ({
      id: v.id,
      count: (v.amenities.value ?? []).length,
    }))
    const maxAmenities = Math.max(...amenityCounts.map((a) => a.count))
    const mostAmenitiesIds =
      maxAmenities > 0
        ? amenityCounts.filter((a) => a.count === maxAmenities).map((a) => a.id)
        : []

    // 1-5 Scorecard metric calculation per venue
    const scorecards: Record<
      number,
      { affordability: number; workScore: number; vibeScore: number }
    > = {}
    venues.forEach((v) => {
      const pLevel = v.prices.value?.level ?? 2
      // Level 1 = 5 stars, Level 4 = 1 star
      const affordability = Math.max(1, 5 - (pLevel - 1))

      const amenities = v.amenities.value ?? []
      let work = 2
      if (amenities.includes('Wi-Fi')) work += 1.5
      if (amenities.includes('Power outlets')) work += 1
      if (v.crowd.value?.level === 'quiet') work += 0.5
      const workScore = Math.min(5, Math.max(1, Math.round(work)))

      let vibe = 3
      if (v.crowd.value?.level === 'moderate') vibe += 1
      if (amenities.includes('Outdoor seating')) vibe += 1
      const vibeScore = Math.min(5, Math.max(1, vibe))

      scorecards[v.id] = { affordability, workScore, vibeScore }
    })

    // Distinct "Best For" taglines per venue
    const bestForTags: Record<number, string> = {}
    venues.forEach((v) => {
      const isCheapest = cheapestVenueIds.includes(v.id)
      const isQuietest = quietestVenueIds.includes(v.id)
      const isLatest = latestVenueIds.includes(v.id)
      const isMostEquipped = mostAmenitiesIds.includes(v.id)

      if (isCheapest && isQuietest) {
        bestForTags[v.id] = t('bestForQuietBudget')
      } else if (isLatest) {
        bestForTags[v.id] = t('bestForLateNight')
      } else if (isMostEquipped) {
        bestForTags[v.id] = t('bestForHighProductivity')
      } else if (isCheapest) {
        bestForTags[v.id] = t('bestForBudget')
      } else if (isQuietest) {
        bestForTags[v.id] = t('bestForLowCrowds')
      } else {
        bestForTags[v.id] = t('bestForRelaxedVibe')
      }
    })

    // Goal recommendations: which venue is recommended for each goal
    const goalMatchVenueIds: Record<GoalFilter, number[]> = {
      all: venues.map((v) => v.id),
      study: venues
        .filter((v) => (v.amenities.value ?? []).includes('Wi-Fi') || v.category.includes('Study'))
        .map((v) => v.id),
      coffee: venues.filter((v) => v.category.includes('Cafe')).map((v) => v.id),
      late: latestVenueIds,
    }

    return {
      unionAmenities,
      cheapestVenueIds,
      quietestVenueIds,
      latestVenueIds,
      nearestVenueIds,
      mostAmenitiesIds,
      scorecards,
      bestForTags,
      goalMatchVenueIds,
    }
  }, [venues, distances, t])

  // Filter amenities list if "Show Differences Only" is active
  const displayedAmenities = useMemo(() => {
    if (!comparisonData) return []
    if (!showDifferencesOnly) return comparisonData.unionAmenities
    return comparisonData.unionAmenities.filter((amenity) => {
      const presentCount = venues.filter((v) =>
        (v.amenities.value ?? []).includes(amenity)
      ).length
      // It's a difference if not ALL have it and not ZERO have it
      return presentCount > 0 && presentCount < venues.length
    })
  }, [comparisonData, showDifferencesOnly, venues])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24 font-sans">
      {/* ── Top Sticky Header ── */}
      <div
        style={{ top: appHeaderH }}
        className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 sticky z-30 shadow-xs"
      >
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight font-sans">
              {t('compareTitle')}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
              {t('compareSubtitle')} · {venues.length} {t('selectedMax')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Show Differences Toggle */}
            <button
              onClick={() => setShowDifferencesOnly(!showDifferencesOnly)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                showDifferencesOnly
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <SlidersHorizontal size={13} />
              <span>{t('differencesOnly')}</span>
            </button>

            {venues.length > 0 &&
              (authStatus === 'signedIn' ? (
                <button
                  onClick={handleSaveComparison}
                  className="flex items-center gap-1.5 px-3.5 py-2 min-h-11 border border-indigo-300 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-lg cursor-pointer"
                >
                  {language === 'ar' ? 'حفظ المقارنة' : 'Save comparison'}
                </button>
              ) : (
                <Link
                  to="/login?next=%2Fcompare"
                  className="flex items-center gap-1.5 px-3.5 py-2 min-h-11 border border-indigo-300 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-lg"
                >
                  {language === 'ar' ? 'سجّل الدخول لحفظ المقارنة' : 'Log in to save'}
                </Link>
              ))}

            {venues.length < 3 && (
              <button
                onClick={() => setShowSelector(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <Plus size={14} />
                <span>{t('addToCompare')}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-6 space-y-6">
        {saveMsg && (
          <p role="status" className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
            {saveMsg}
          </p>
        )}
        {venues.length === 1 && (
          <p role="status" className="text-xs font-bold text-amber-700 dark:text-amber-300">
            {language === 'ar' ? 'أضف مكانًا آخر على الأقل للمقارنة (من 2 إلى 3).' : 'Add at least one more place to compare (2 to 3 places).'}
          </p>
        )}
        {/* ── Empty State ── */}
        {venues.length === 0 && (
          <div className="max-w-md mx-auto py-24 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-xs border border-indigo-100 dark:border-indigo-800">
              <MapPin size={28} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">{t('noPlacesInCompare')}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                {t('noPlacesInCompareDesc')}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                onClick={() => setShowSelector(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Plus size={15} />
                <span>{t('addPlace')}</span>
              </button>
              <Link
                to={getLastExploreUrl()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl shadow-2xs transition-colors"
              >
                {t('browseDirectory')}
              </Link>
            </div>
          </div>
        )}

        {/* ── Personalized Quick Goal Filter Pills ── */}
        {venues.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider mr-1">
              {t('findBestFor')}
            </span>
            <button
              onClick={() => setActiveGoal('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeGoal === 'all'
                  ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {t('allGoals')}
            </button>
            <button
              onClick={() => setActiveGoal('study')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeGoal === 'study'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {t('goalStudy')}
            </button>
            <button
              onClick={() => setActiveGoal('coffee')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeGoal === 'coffee'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {t('goalCoffee')}
            </button>
            <button
              onClick={() => setActiveGoal('late')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeGoal === 'late'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {t('goalLate')}
            </button>
          </div>
        )}

        {/* ── Executive Comparison Verdict Ribbon ── */}
        {venues.length > 1 && comparisonData && (
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white p-3.5 rounded-2xl flex flex-wrap items-center justify-around gap-3 text-xs font-mono shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-500/30">
                <Trophy size={11} /> {t('bestPrice')}
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {venues.find((v) => comparisonData.cheapestVenueIds.includes(v.id))?.name ?? '—'}
              </span>
            </div>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden md:block" />

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 font-bold border border-sky-200 dark:border-sky-500/30">
                <Users size={11} /> {t('quietestCrowd')}
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {venues.find((v) => comparisonData.quietestVenueIds.includes(v.id))?.name ?? '—'}
              </span>
            </div>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden md:block" />

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold border border-amber-200 dark:border-amber-500/30">
                <Footprints size={11} /> {t('nearestToYou')}
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {venues.find((v) => comparisonData.nearestVenueIds.includes(v.id))?.name ?? '—'}
              </span>
            </div>
          </div>
        )}

        {/* ── Side-by-Side Visual Comparison Cards ── */}
        {venues.length > 0 && comparisonData && (
          <div
            className={`grid grid-cols-1 ${
              venues.length === 2
                ? 'md:grid-cols-2 max-w-4xl mx-auto'
                : 'md:grid-cols-3'
            } gap-6 items-stretch`}
          >
            {venues.map((v) => {
              const open = isOpenNow(v)
              const photo = resolveVenuePhotoUrl(v.id, v.photos.value?.[0]?.url)
              const crowdVal = v.crowd.value
              const priceVal = v.prices.value
              const venueAmenities = v.amenities.value ?? []
              const distKm = distances[v.id]
              const scores = comparisonData.scorecards[v.id]

              // Comparative Winner Flags
              const isCheapest = comparisonData.cheapestVenueIds.includes(v.id)
              const isQuietest = comparisonData.quietestVenueIds.includes(v.id)
              const isLatest = comparisonData.latestVenueIds.includes(v.id)
              const isNearest = comparisonData.nearestVenueIds.includes(v.id)
              const isGoalMatch = comparisonData.goalMatchVenueIds[activeGoal]?.includes(v.id)

              return (
                <div
                  key={v.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl border shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                    activeGoal !== 'all' && isGoalMatch
                      ? 'border-indigo-600 ring-2 ring-indigo-500/30'
                      : 'border-slate-200/90 dark:border-slate-800'
                  }`}
                >
                  <div>
                    {/* Photo Header */}
                    <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 rounded-t-2xl">
                      <img
                        src={photo}
                        alt={v.name}
                        onError={(e) => {
                          if (e.currentTarget.src !== window.location.origin + LOCAL_PLACEHOLDER_PHOTO) {
                            e.currentTarget.src = LOCAL_PLACEHOLDER_PHOTO
                          }
                        }}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />

                      {/* Remove Button */}
                      <button
                        onClick={() => removeVenue(v.id)}
                        title="Remove from comparison"
                        className="absolute top-3 end-3 p-1.5 bg-black/40 hover:bg-black/60 text-white rounded-full transition-colors backdrop-blur-xs cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>

                      {/* Top Badges: Category & Winner Callouts */}
                      <div className="absolute top-3 start-3 flex flex-wrap gap-1.5 items-center">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/90 text-indigo-700 backdrop-blur-xs shadow-xs">
                          {translateCategory(v.category, language)}
                        </span>
                        {isNearest && distKm !== null && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500 text-white shadow-xs flex items-center gap-1">
                            <Footprints size={10} /> {t('closest')}
                          </span>
                        )}
                        {isCheapest && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500 text-white shadow-xs flex items-center gap-1">
                            <Trophy size={10} /> {t('cheapest')}
                          </span>
                        )}
                        {isQuietest && !isCheapest && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-sky-500 text-white shadow-xs flex items-center gap-1">
                            <Users size={10} /> {t('quietest')}
                          </span>
                        )}
                      </div>

                      {/* Title & Location Overlay */}
                      <div className="absolute bottom-3 start-3 end-3 text-white">
                        <h3 className="text-lg font-black leading-tight drop-shadow-xs">
                          {v.name}
                        </h3>
                        <p className="text-xs text-slate-200 flex items-center gap-1 font-mono mt-0.5 truncate">
                          <MapPin size={12} className="text-indigo-300 shrink-0" />
                          {v.address.value ?? 'Alexandria'}
                          {distKm !== null && (
                            <span className="text-amber-300 font-bold ml-1">
                              · {formatDistance(distKm)} {t('away')}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* "Why Pick This Place" Verdict Tag */}
                    <div className="bg-indigo-50/70 dark:bg-indigo-950/40 border-b border-indigo-100/70 dark:border-indigo-900/60 px-4 py-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sparkles size={13} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                        <span className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200 leading-tight">
                          {comparisonData.bestForTags[v.id]}
                        </span>
                      </div>
                      {distKm !== null && (
                        <span className="text-[10px] font-mono font-bold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-700">
                          ~{Math.round(distKm * 12)} {t('minWalk')}
                        </span>
                      )}
                    </div>

                    {/* Card Content Shelves */}
                    <div className="p-4 space-y-3.5">
                      {/* Head-to-Head 1-5 Scorecard */}
                      <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                          {t('venueScorecard')}
                        </span>
                        <div className="grid grid-cols-3 gap-1.5 text-center">
                          <div className="bg-white dark:bg-slate-900 p-1 rounded border border-slate-200/80 dark:border-slate-700">
                            <span className="text-[9px] text-slate-400 block font-mono">{t('scoreValue')}</span>
                            <span className="font-black text-emerald-700 dark:text-emerald-400 text-xs">
                              {'★'.repeat(scores.affordability)}
                            </span>
                          </div>
                          <div className="bg-white dark:bg-slate-900 p-1 rounded border border-slate-200/80 dark:border-slate-700">
                            <span className="text-[9px] text-slate-400 block font-mono">{t('scoreWork')}</span>
                            <span className="font-black text-indigo-600 dark:text-indigo-400 text-xs">
                              {'★'.repeat(scores.workScore)}
                            </span>
                          </div>
                          <div className="bg-white dark:bg-slate-900 p-1 rounded border border-slate-200/80 dark:border-slate-700">
                            <span className="text-[9px] text-slate-400 block font-mono">{t('scoreVibe')}</span>
                            <span className="font-black text-amber-600 dark:text-amber-400 text-xs">
                              {'★'.repeat(scores.vibeScore)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Shelf 1: Status & Live Crowd */}
                      <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span
                            className={`font-bold flex items-center gap-1.5 ${
                              open === true
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : open === false
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-slate-500'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                open === true
                                  ? 'bg-emerald-500 animate-pulse'
                                  : open === false
                                  ? 'bg-rose-400'
                                  : 'bg-slate-300'
                              }`}
                            />
                            {open === true ? t('openNow') : open === false ? t('closed') : t('hoursUnknown')}
                          </span>
                          <DataQualityBadge label={v.openingHours.quality} size="mini" />
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-xs">
                          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1 text-[11px] font-mono">
                            <Users size={13} className="text-indigo-600 dark:text-indigo-400" /> {t('liveCrowd')}
                          </span>
                          <span
                            className={`font-bold capitalize px-2 py-0.5 rounded border text-xs flex items-center gap-1 ${
                              isQuietest
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-400/30'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {crowdVal ? (crowdVal.level === 'quiet' ? t('crowdQuiet') : crowdVal.level === 'moderate' ? t('crowdModerate') : t('crowdBusy')) : t('noData')}
                            {isQuietest && (
                              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold">
                                ({t('lowest')})
                              </span>
                            )}
                            <DataQualityBadge label={v.crowd.quality} size="mini" />
                          </span>
                        </div>
                      </div>

                      {/* Shelf 2: Price Guide & Schedule */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div
                          className={`p-2.5 rounded-xl border space-y-0.5 ${
                            isCheapest
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-800 ring-1 ring-emerald-400/20'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-100 dark:border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                              {t('priceGuide')}
                            </span>
                            {isCheapest ? (
                              <span className="text-[9px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-1 rounded">
                                {t('best')}
                              </span>
                            ) : (
                              <DataQualityBadge label={v.prices.quality} size="mini" />
                            )}
                          </div>
                          <span
                            className={`font-black text-sm block ${
                              isCheapest ? 'text-emerald-700 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'
                            }`}
                          >
                            {priceVal ? '£'.repeat(priceVal.level) : '—'}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate font-mono">
                            {priceVal?.minEgp && priceVal?.maxEgp
                              ? language === 'ar'
                                ? `${priceVal.minEgp}–${priceVal.maxEgp} ج.م`
                                : `${priceVal.minEgp}–${priceVal.maxEgp} EGP`
                              : t('notSpecified')}
                          </span>
                        </div>

                        <div
                          className={`p-2.5 rounded-xl border space-y-0.5 ${
                            isLatest
                              ? 'bg-amber-50/50 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800 ring-1 ring-amber-400/20'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-100 dark:border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                              {t('todaysHours')}
                            </span>
                            {isLatest && (
                              <span className="text-[9px] font-black text-amber-800 dark:text-amber-400 bg-amber-100 dark:bg-amber-950 px-1 rounded">
                                {t('latest')}
                              </span>
                            )}
                          </div>
                          <span className="font-bold text-slate-800 dark:text-slate-200 text-xs block truncate mt-1">
                            {getTodayHoursString(v, t)}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            {t('cairoTime')}
                          </span>
                        </div>
                      </div>

                      {/* Shelf 3: Amenities Cross-Check Matrix */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                            {t('amenitiesCount')} ({venueAmenities.length}/{comparisonData.unionAmenities.length})
                          </span>
                          <DataQualityBadge label={v.amenities.quality} size="mini" />
                        </div>

                        {/* Interactive Cross-Check Grid (Check vs Cross) */}
                        <div className="space-y-1 bg-slate-50/70 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                          {displayedAmenities.map((amenity) => {
                            const hasAmenity = venueAmenities.includes(amenity)
                            return (
                              <div
                                key={amenity}
                                className="flex items-center justify-between text-xs py-0.5"
                              >
                                <span
                                  className={`text-[11px] ${
                                    hasAmenity
                                      ? 'text-slate-800 dark:text-slate-200 font-semibold'
                                      : 'text-slate-400 dark:text-slate-500 line-through'
                                  }`}
                                >
                                  {translateAmenity(amenity, language)}
                                </span>
                                {hasAmenity ? (
                                  <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded border border-emerald-200/60 dark:border-emerald-800">
                                    <Check size={10} className="text-emerald-600 dark:text-emerald-400" /> {t('yes')}
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-0.5 text-[10px] font-semibold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded">
                                    <XIcon size={10} className="text-slate-400 dark:text-slate-500" /> {t('no')}
                                  </span>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Action CTAs */}
                  <div className="p-4 pt-0 space-y-2">
                    <a
                      href={getGoogleMapsUrl(
                        v.location.latitude,
                        v.location.longitude,
                        v.name
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                    >
                      <Navigation size={13} />
                      {t('openInGoogleMaps')}
                    </a>
                    <Link
                      to={`/place/${v.id}`}
                      className="flex items-center justify-center gap-1 w-full py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors"
                    >
                      <span>{t('viewFullDossier')}</span>
                      <ArrowRight size={13} className="rtl:rotate-180" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Modal ── */}
      {showSelector && (
        <VenueSelectorModal
          exclude={selectedIds}
          onSelect={handleAddVenue}
          onClose={() => setShowSelector(false)}
        />
      )}
    </div>
  )
}