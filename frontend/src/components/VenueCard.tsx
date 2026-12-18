import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Clock,
  Navigation,
  Users,
  ArrowRight,
  HelpCircle,
  ImageIcon,
  ExternalLink,
  Bookmark,
} from 'lucide-react'
import type { VenueSummary } from '../types/venue'
import { formatDistance, getGoogleMapsUrl } from '../utils/format'
import { formatRelative } from '../utils/time'
import { addToCompare, isInCompare, removeFromCompare } from '../utils/compareStorage'
import { isSaved, toggleSave } from '../utils/savedStorage'
import { useThemeLanguage } from '../context/themeLanguageState'
import { translateCategory } from '../context/translations'
import DataQualityBadge from './DataQualityBadge'
import { LOCAL_PLACEHOLDER_PHOTO, resolveVenuePhotoUrl } from '../utils/venuePhoto'
import { priceSpendText } from './filters/priceLevels'

interface VenueCardProps {
  venue: VenueSummary
  selected?: boolean
  onSelect?: (id: number) => void
  onHover?: (id: number | null) => void
}

export default function VenueCard({
  venue,
  selected = false,
  onSelect,
  onHover,
}: VenueCardProps) {
  const { t, language, isRtl } = useThemeLanguage()
  const [isHovered, setIsHovered] = useState(false)
  const [imgLoaded, setImgLoaded] = useState(false)
  const [inCompare, setInCompare] = useState(() => isInCompare(venue.id))
  const [saved, setSaved] = useState(() => isSaved(venue.id))
  const crowd = venue.crowd?.value

  useEffect(() => {
    const handleSavedChange = () => setSaved(isSaved(venue.id))
    const handleCompareChange = () => setInCompare(isInCompare(venue.id))
    window.addEventListener('saved-updated', handleSavedChange)
    window.addEventListener('compare-updated', handleCompareChange)
    return () => {
      window.removeEventListener('saved-updated', handleSavedChange)
      window.removeEventListener('compare-updated', handleCompareChange)
    }
  }, [venue.id])

  const photoUrl = resolveVenuePhotoUrl(venue.id, venue.primaryPhotoUrl)
  const priceText = venue.priceLevel ? priceSpendText(venue.priceLevel, language) : null
  const googleMapsUrl = getGoogleMapsUrl(
    venue.location.latitude,
    venue.location.longitude,
    venue.name
  )

  const renderOpenStatus = () => {
    if (venue.openNow === null) {
      return (
        <span className="text-amber-300 font-semibold flex items-center gap-1 text-[11px]">
          <HelpCircle className="w-3 h-3 text-amber-300" />
          {t('hoursUnavailable')}
        </span>
      )
    }
    if (venue.openNow) {
      return (
        <span className="text-emerald-300 font-bold flex items-center gap-1.5 text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {t('openNow')}
        </span>
      )
    }
    return (
      <span className="text-slate-300 font-medium flex items-center gap-1 text-[11px]">
        <Clock className="w-3 h-3 text-slate-400" />
        {t('closed')}
      </span>
    )
  }

  return (
    <article
      onClick={() => onSelect?.(venue.id)}
      onMouseEnter={() => {
        setIsHovered(true)
        onHover?.(venue.id)
      }}
      onMouseLeave={() => {
        setIsHovered(false)
        onHover?.(null)
      }}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect?.(venue.id)
        }
      }}
            className={`group relative cursor-pointer rounded-2xl transition-all duration-300 bg-white dark:bg-slate-900 flex flex-col justify-between border overflow-hidden outline-hidden hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:ring-2 focus-visible:ring-indigo-600 ${
        selected
          ? 'border-indigo-600 dark:border-indigo-500 ring-2 ring-indigo-600/30 dark:ring-indigo-500/40 shadow-lg bg-indigo-50/10 dark:bg-indigo-950/20'
          : 'border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-xl'
      }`}
      aria-selected={selected}
    >
      {/* ── 1. Image Preview with Darkening Dim & Text Overlay on Hover ── */}
        <div className="relative h-60 w-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={venue.name}
            width={400}
            height={240}
            loading="lazy"
            decoding="async"
                        onLoad={() => setImgLoaded(true)}
            onError={(e) => {
              if (e.currentTarget.src !== window.location.origin + LOCAL_PLACEHOLDER_PHOTO) {
                e.currentTarget.src = LOCAL_PLACEHOLDER_PHOTO
              } else {
                setImgLoaded(true)
              }
            }}
            className={`w-full h-full object-cover transition-all duration-300 motion-reduce:transition-none ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            } ${isHovered ? 'scale-[1.03] motion-reduce:scale-100 brightness-[0.22] blur-[1px]' : 'brightness-[0.92]'}`}

          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs">
            <ImageIcon className="w-6 h-6 mb-1 text-slate-300" />
            <span>{t('noPhotoYet')}</span>
          </div>
        )}

        {/* ── Persistent Floating Bookmark Button (ALWAYS visible & clickable at z-30) ── */}
        <div className="absolute top-3 end-3 z-30 pointer-events-auto">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              const res = toggleSave(venue.id)
              setSaved(res.isSaved)
            }}
            title={saved ? (isRtl ? 'إزالة من المحفوظات' : 'Remove from saved binder') : (isRtl ? 'حفظ المكان' : 'Save place to binder')}
            className={`p-1.5 rounded-lg backdrop-blur-md transition-all shadow-md cursor-pointer border flex items-center justify-center ${
              saved
                ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 hover:scale-105'
                : 'bg-white/95 text-slate-700 hover:text-indigo-600 border-slate-200/80 hover:bg-white hover:scale-105'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Regular State (When NOT hovered) */}
        {!isHovered && (
          <>
            {/* Category Badge overlay on top-start */}
            <div className="absolute top-3 start-3 z-10">
              <span className="font-bold text-slate-900 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-md text-[11px] tracking-tight shadow-xs border border-slate-200/60 font-mono">
                {translateCategory(venue.category, language)}
              </span>
            </div>

            {/* Distance Badge overlay on top-end (positioned next to the bookmark button) */}
            {venue.distanceKm !== undefined && (
              <div className="absolute top-3 end-12 z-10">
                <span className="flex items-center gap-1 font-mono text-[11px] font-bold text-slate-800 bg-white/95 backdrop-blur-xs px-2 py-1 rounded-md shadow-xs border border-slate-200/60">
                  <Navigation className="w-3 h-3 text-indigo-600" />
                  {formatDistance(venue.distanceKm)}
                </span>
              </div>
            )}

            {/* Open Now quick pill on bottom-start */}
            <div className="absolute bottom-3 start-3 z-10">
              <div className="bg-slate-950/80 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-white text-[11px] flex items-center shadow-xs">
                {renderOpenStatus()}
              </div>
            </div>
          </>
        )}

        {/* ── Hover Overlay: Full Rich Details Overlay (Directly over the Dimmed Photo) ── */}
        <div
          className={`absolute inset-0 z-20 p-4 flex flex-col justify-between text-white transition-all duration-300 ${
            isHovered ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          {/* Top: only values that come from the API, each with its label */}
          <div className="space-y-2 border-b border-white/15 pb-2.5 pe-10 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-bold text-emerald-300">
                {priceText ?? '—'}
              </span>
              <DataQualityBadge label={venue.priceQuality} size="compact" />
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-200">
              {renderOpenStatus()}
              <DataQualityBadge label={venue.openNowQuality} size="compact" />
            </div>
          </div>

          {/* Bottom Row: Crowd Signal + Directions Link */}
          <div className="pt-2 border-t border-white/15 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                {t('liveCrowd')}:
                <strong className="text-white capitalize font-bold ms-1">
                  {crowd?.isStale ? (isRtl ? 'قديم' : 'Out of date') : crowd ? (crowd.level === 'quiet' ? t('crowdQuiet') : crowd.level === 'moderate' ? t('crowdModerate') : t('crowdBusy')) : t('unreported')}
                </strong>
              </span>
              <span className="flex items-center gap-1.5">
                {crowd && (
                  <span className="text-[10px] text-slate-400 font-mono">
                    {formatRelative(crowd.reportedAt, undefined, isRtl)}
                  </span>
                )}
                <DataQualityBadge label={venue.crowd.quality} size="compact" />
              </span>
            </div>

            {/* Direct Google Maps Navigation Button inside Hover Overlay */}
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{t('navigateInGoogleMaps')}</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
          </div>
        </div>
      </div>

      {/* ── 2. Card Content (Title, Verified Strip & Action Links) ── */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-mono text-[11px] text-indigo-700 font-bold uppercase tracking-wider">
              {translateCategory(venue.category, language)}
            </span>
            <DataQualityBadge label={venue.priceQuality} size="compact" />
          </div>

          <h3 className="text-base font-black text-slate-950 dark:text-white tracking-tight leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            <Link
              to={`/place/${venue.id}`}
              onClick={(e) => e.stopPropagation()}
              className="hover:underline focus:underline outline-hidden"
            >
              {venue.name}
            </Link>
          </h3>
        </div>

        {/* Action Link Footer with Directions Button */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold transition-colors"
          >
            <Navigation className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>{t('directions')}</span>
          </a>

          <Link
            to={`/place/${venue.id}`}
            onClick={(e) => e.stopPropagation()}
            className="text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline outline-hidden"
          >
            <span>{t('viewPlace')}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180" />
          </Link>
        </div>

        {/* Quick Save & Compare Action Bar */}
        <div className="pt-2 border-t border-slate-50 dark:border-slate-800/60 flex items-center justify-between">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              const res = toggleSave(venue.id)
              setSaved(res.isSaved)
            }}
            className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded transition-all flex items-center gap-1 cursor-pointer ${
              saved
                ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200'
                : 'text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700'
            }`}
          >
            <Bookmark className={`w-3 h-3 ${saved ? 'fill-indigo-600 dark:fill-indigo-400' : ''}`} />
            <span>{saved ? t('savedInList') : t('savePlace')}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              if (inCompare) {
                removeFromCompare(venue.id)
                setInCompare(false)
              } else {
                const res = addToCompare(venue.id)
                if (res.success) {
                  setInCompare(true)
                } else {
                  alert(res.message)
                }
              }
            }}
            className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded transition-all flex items-center gap-1 cursor-pointer ${
              inCompare
                ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200'
                : 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900'
            }`}
          >
            {inCompare ? t('inCompare') : t('addToCompare')}
          </button>
        </div>
      </div>
    </article>
  )
}
