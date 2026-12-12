import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Clock,
  Coins,
  Users,
  Bookmark,
  Share2,
  Check,
  Globe,
  Phone,
  AlertTriangle,
  Navigation,
} from 'lucide-react'
import { ApiRequestError } from '../api/client'
import { getVenue } from '../api/venues'
import DataQualityBadge from '../components/DataQualityBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import LoadingSkeleton from '../components/LoadingSkeleton'
import type { VenueDetail } from '../types/venue'
import { dayName, formatHours, formatPrice, getGoogleMapsUrl } from '../utils/format'
import { formatRelative } from '../utils/time'
import { isSaved as checkIsSaved, toggleSave } from '../utils/savedStorage'
import CrowdReportModal from '../components/CrowdReportModal'
import { useThemeLanguage } from '../context/themeLanguageState'
import { translateAmenity, translateCategory, type TranslationKey } from '../context/translations'
import { LOCAL_PLACEHOLDER_PHOTO, resolveVenuePhotoUrl } from '../utils/venuePhoto'
import { getLastExploreUrl } from '../utils/exploreHistory'

interface Result {
  id: number
  venue: VenueDetail | null
  error: string | null
  notFound: boolean
}

function openNowBadge(venue: VenueDetail, t: (k: TranslationKey) => string) {
  if (venue.openNow === null) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
        {t('hoursUnavailable')}
      </span>
    )
  }
  if (venue.openNow) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        {t('openNow')}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
      <span className="w-2 h-2 rounded-full bg-slate-400" />
      {t('closed')}
    </span>
  )
}

function subscribeSaved(callback: () => void) {
  window.addEventListener('saved-updated', callback)
  return () => window.removeEventListener('saved-updated', callback)
}

export default function PlaceProfilePage() {
  const { t, language, isRtl } = useThemeLanguage()
  const id = Number(useParams().id)
  const location = useLocation()
  const [result, setResult] = useState<Result | null>(null)
  const [attempt, setAttempt] = useState(0)
  const isSaved = useSyncExternalStore(subscribeSaved, () => checkIsSaved(id))
  const [copied, setCopied] = useState(false)
  const [reportModalOpen, setReportModalOpen] = useState(false)

  // Explore passes its URL (with the filters) as link state: <Link state={{ from }}>.
  // Without it, the button goes to plain Explore.
  const from = (location.state as { from?: string } | null)?.from ?? getLastExploreUrl()

  const invalidId = !Number.isInteger(id) || id < 1

  const handleCrowdReportSuccess = (report: {
    level: 'quiet' | 'moderate' | 'busy'
    reportedAt: string
  }) => {
    setResult((prev) => {
      if (!prev || !prev.venue) return prev
      return {
        ...prev,
        venue: {
          ...prev.venue,
          crowd: {
            value: {
              level: report.level,
              reportedAt: report.reportedAt,
              isStale: false,
            },
            quality: 'user_reported',
            updatedAt: report.reportedAt,
            sourceNote: 'Reported by you just now',
          },
        },
      }
    })
  }

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    if (invalidId) return
    let cancelled = false
    getVenue(id)
      .then((venue) => {
        if (!cancelled) setResult({ id, venue, error: null, notFound: false })
      })
      .catch((e: Error) => {
        if (cancelled) return
        const notFound = e instanceof ApiRequestError && e.status === 404
        setResult({ id, venue: null, error: e.message, notFound })
      })
    return () => {
      cancelled = true
    }
  }, [id, invalidId, attempt])

  const venue = result?.venue ?? null

  useEffect(() => {
    if (!venue) return
    const previous = document.title
    document.title = `${venue.name} | Spotted`
    return () => {
      document.title = previous
    }
  }, [venue])

  const retry = () => {
    setResult(null)
    setAttempt((a) => a + 1)
  }

  const loading = !invalidId && result?.id !== id

  const notFoundState = (
    <EmptyState
      variant="search"
      title="We could not find that place"
      message="It may have been removed, or the link is wrong."
    />
  )

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 font-sans">
      {/* Top Navigation & Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to={from}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          {t('backToDirectory')}
        </Link>

        {venue && (
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={getGoogleMapsUrl(venue.location.latitude, venue.location.longitude, venue.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-700 hover:bg-indigo-800 text-white shadow-2xs transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              {t('directions')}
            </a>
            <button
              onClick={() => toggleSave(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                isSaved
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 shadow-2xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-indigo-600 text-indigo-600' : ''}`} />
              {isSaved ? t('savedInList') : t('savePlace')}
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Share2 className="w-3.5 h-3.5" />
              {copied ? (isRtl ? 'تم نسخ الرابط!' : 'Link Copied!') : (isRtl ? 'مشاركة' : 'Share')}
            </button>
          </div>
        )}
      </div>

      {/* Invalid ID */}
      {invalidId && notFoundState}

      {/* Loading */}
      {loading && <LoadingSkeleton variant="profile" label="Loading place" className="mt-2" />}

      {/* Not Found */}
      {!loading && result?.notFound && notFoundState}

      {/* Error with retry */}
      {!loading && result?.error && !result.notFound && (
        <ErrorState
          title="We could not load this place"
          message={result.error}
          onRetry={retry}
          size="inline"
        />
      )}

      {/* Main Content */}
      {!loading && venue && (
        <article className="space-y-6">
          {/* Header Title Banner */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded">
                  {translateCategory(venue.category, language)}
                </span>
                {openNowBadge(venue, t)}
              </div>
              <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">{venue.name}</h1>
              {venue.address.value && (
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1.5">
                  <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>{venue.address.value}</span>
                  <DataQualityBadge label={venue.address.quality} size="compact" />
                </p>
              )}
            </div>
            <div className="text-start md:text-end shrink-0">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-bold">
                {isRtl ? 'حي الإسكندرية' : 'Alexandria District'}
              </span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
                {venue.location.latitude.toFixed(3)}°N, {venue.location.longitude.toFixed(3)}°E
              </span>
            </div>
          </div>

          {/* 2-Column Structured Civic Dossier Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Columns: Gallery, Narrative, Amenities */}
            <div className="lg:col-span-7 space-y-6">
              {/* Photo Showcase */}
              <div className="aspect-video w-full rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200/90 dark:border-slate-800 shadow-xs relative">
                <img
                  src={resolveVenuePhotoUrl(venue.id, venue.photos.value?.[0]?.url)}
                  alt={venue.photos.value?.[0]?.caption ?? venue.name}
                  onError={(e) => {
                    if (e.currentTarget.src !== window.location.origin + LOCAL_PLACEHOLDER_PHOTO) {
                      e.currentTarget.src = LOCAL_PLACEHOLDER_PHOTO
                    }
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 start-3">
                  <DataQualityBadge
                    label={venue.photos.quality}
                    updatedAt={venue.photos.updatedAt}
                    sourceNote={venue.photos.sourceNote}
                  />
                </div>
                {venue.photos.value && venue.photos.value.length > 0 && (
                  <div className="absolute bottom-3 end-3 bg-slate-950/70 backdrop-blur-xs text-white text-[11px] font-mono px-2.5 py-1 rounded-md">
                    {venue.photos.value.length} {venue.photos.value.length === 1 ? t('photoSingular') : t('photoPlural')}
                  </div>
                )}
              </div>

              {/* Description */}
              {venue.description && (
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                    {t('aboutThisVenue')}
                  </span>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{venue.description}</p>
                </div>
              )}

              {/* Amenities Breakdown */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                    {t('featuresAndAmenities')}
                  </span>
                  <DataQualityBadge label={venue.amenities.quality} size="compact" />
                </div>
                {venue.amenities.value && venue.amenities.value.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {venue.amenities.value.map((amenity) => (
                      <span
                        key={amenity}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{translateAmenity(amenity, language)}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">{t('noAmenitiesDocumented')}</p>
                )}
              </div>

              {/* Contact Information */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                    {t('directContact')}
                  </span>
                  <DataQualityBadge label={venue.contact.quality} size="compact" />
                </div>
                <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                  {venue.contact.value?.phone ? (
                    <a
                      href={`tel:${venue.contact.value.phone}`}
                      className="inline-flex items-center gap-1.5 text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      <Phone className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      {venue.contact.value.phone}
                    </a>
                  ) : (
                    <span className="text-slate-400">{t('noPhoneListed')}</span>
                  )}
                  {venue.contact.value?.website && (
                    <a
                      href={venue.contact.value.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400 hover:underline font-semibold"
                    >
                      <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      {t('officialWebsite')}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Trust & Operational Rail (Sticky on desktop) */}
            <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
              {/* Live Crowd Card */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> {t('liveCrowdLevel')}
                  </span>
                  <DataQualityBadge
                    label={venue.crowd.quality}
                    updatedAt={venue.crowd.updatedAt}
                    sourceNote={venue.crowd.sourceNote}
                    size="compact"
                  />
                </div>

                {venue.crowd.value ? (
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-slate-900 dark:text-slate-100 capitalize">
                        {venue.crowd.value.level === 'quiet'
                          ? t('crowdQuiet')
                          : venue.crowd.value.level === 'moderate'
                          ? t('crowdModerate')
                          : t('crowdBusy')}
                      </span>
                      {venue.crowd.value.isStale && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          {t('outOfDate')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {t('reported')} {formatRelative(venue.crowd.value.reportedAt, undefined, isRtl)}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">{t('noRecentReport')}</p>
                )}

                <button
                  type="button"
                  onClick={() => setReportModalOpen(true)}
                  className="w-full py-2 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300 text-xs font-bold rounded-lg border border-indigo-200/80 dark:border-indigo-800 transition-colors shadow-2xs cursor-pointer active:scale-98"
                >
                  {t('submitLiveCrowdReport')}
                </button>
              </div>

              {/* Opening Hours Schedule */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> {t('weeklySchedule')}
                  </span>
                  <DataQualityBadge
                    label={venue.openingHours.quality}
                    updatedAt={venue.openingHours.updatedAt}
                    sourceNote={venue.openingHours.sourceNote}
                    size="compact"
                  />
                </div>

                {venue.openingHours.value ? (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {venue.openingHours.value.map((h) => {
                      const today = new Date().getDay() === h.weekday
                      return (
                        <li
                          key={h.weekday}
                          className={`py-2 flex items-center justify-between ${
                            today ? 'font-bold text-indigo-900 dark:text-indigo-200 bg-indigo-50/50 dark:bg-indigo-950/40 -mx-2 px-2 rounded' : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span>{dayName(h.weekday, isRtl)}</span>
                          <span className="font-mono text-slate-600 dark:text-slate-400">{formatHours(h, isRtl)}</span>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400 italic">{t('operatingScheduleNotListed')}</p>
                )}
              </div>

              {/* Price Range Breakdown */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> {t('priceGuide')}
                  </span>
                  <DataQualityBadge
                    label={venue.prices.quality}
                    updatedAt={venue.prices.updatedAt}
                    sourceNote={venue.prices.sourceNote}
                    size="compact"
                  />
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {venue.prices.value ? formatPrice(venue.prices.value, isRtl) : t('priceNotAvailable')}
                </div>
                {venue.prices.sourceNote && (
                  <p className="text-[11px] font-mono text-slate-400">{venue.prices.sourceNote}</p>
                )}
              </div>
            </div>
          </div>
        </article>
      )}

      {venue && (
        <CrowdReportModal
          venueId={venue.id}
          venueName={venue.name}
          isOpen={reportModalOpen}
          onClose={() => setReportModalOpen(false)}
          onSuccess={handleCrowdReportSuccess}
        />
      )}
    </div>
  )
}
