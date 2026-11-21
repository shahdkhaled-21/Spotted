import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Clock,
  Navigation,
  Users,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  ImageIcon,
  MapPin,
  Check,
  ExternalLink,
  Bookmark,
} from 'lucide-react'
import type { VenueSummary } from '../types/venue'
import { formatDistance, getGoogleMapsUrl } from '../utils/format'
import { formatRelative } from '../utils/time'
import { addToCompare, isInCompare, removeFromCompare } from '../utils/compareStorage'
import { isSaved, toggleSave } from '../utils/savedStorage'
import { useThemeLanguage, translateAmenity, translateCategory } from '../context/ThemeLanguageContext'

// Curated photo fallback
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

// Mock amenities & address data per venue for rich card hover
const VENUE_EXTRA_DETAILS: Record<
  number,
  { address: string; hours: string; priceRange: string; amenities: string[] }
> = {
  1: {
    address: 'Corniche Rd, Sidi Gaber',
    hours: '08:00 - 23:00 (Daily)',
    priceRange: '50 - 140 EGP',
    amenities: ['Wi-Fi', 'Power Outlets', 'Quiet Room', 'Outdoor'],
  },
  2: {
    address: 'Fouad Street, Downtown',
    hours: '18:00 - 01:00 (Late Night)',
    priceRange: '120 - 300 EGP',
    amenities: ['AC', 'Late Hours', 'Card Payment'],
  },
  3: {
    address: 'Stanley Bay, Alexandria',
    hours: '09:00 - 22:00 (Closed Fri)',
    priceRange: '30 - 90 EGP',
    amenities: ['Fast Wi-Fi', 'Study Desks', 'Silent Zone'],
  },
  4: {
    address: 'Montaza Corniche',
    hours: '10:00 - 00:00 (Daily)',
    priceRange: '70 - 180 EGP',
    amenities: ['Sea View', 'Outdoor Seating', 'Pet Friendly'],
  },
  5: {
    address: 'Smouha Square, Alexandria',
    hours: '08:30 - 22:00',
    priceRange: '60 - 150 EGP',
    amenities: ['Meeting Rooms', 'High-Speed Net', 'Coffee'],
  },
  6: {
    address: 'Mansheya Quarter',
    hours: '12:00 - 23:30',
    priceRange: '150 - 400 EGP',
    amenities: ['Family Seating', 'Air Conditioned'],
  },
  7: {
    address: 'Glim Beach Promenade',
    hours: '07:30 - 23:00',
    priceRange: '45 - 110 EGP',
    amenities: ['Espresso Bar', 'Terrace', 'Wi-Fi'],
  },
  8: {
    address: 'Bahary, Alexandria Citadel',
    hours: '11:00 - 01:00',
    priceRange: '80 - 220 EGP',
    amenities: ['Harbor View', 'Late Kitchen', 'Cards'],
  },
}

const VENUE_EXTRA_DETAILS_AR: Record<
  number,
  { address: string; hours: string; priceRange: string }
> = {
  1: {
    address: 'طريق الكورنيش، سيدي جابر',
    hours: '08:00 - 23:00 (يومياً)',
    priceRange: '50 - 140 ج.م',
  },
  2: {
    address: 'شارع فؤاد، وسط البلد',
    hours: '18:00 - 01:00 (ليلاً)',
    priceRange: '120 - 300 ج.م',
  },
  3: {
    address: 'خليج ستانلي، الإسكندرية',
    hours: '09:00 - 22:00 (مغلق الجمعة)',
    priceRange: '30 - 90 ج.م',
  },
  4: {
    address: 'كورنيش المنتزه',
    hours: '10:00 - 00:00 (يومياً)',
    priceRange: '70 - 180 ج.م',
  },
  5: {
    address: 'ميدان سموحة، الإسكندرية',
    hours: '08:30 - 22:00',
    priceRange: '60 - 150 ج.م',
  },
  6: {
    address: 'حي المنشية',
    hours: '12:00 - 23:30',
    priceRange: '150 - 400 ج.م',
  },
  7: {
    address: 'ممشى شاطئ جليم',
    hours: '07:30 - 23:00',
    priceRange: '45 - 110 ج.م',
  },
  8: {
    address: 'بحري، قلعة قايتباي',
    hours: '11:00 - 01:00',
    priceRange: '80 - 220 ج.م',
  },
}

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

  const photoUrl = venue.primaryPhotoUrl || VENUE_PHOTO_MAP[venue.id] || VENUE_PHOTO_MAP[1]
  const rawExtra = VENUE_EXTRA_DETAILS[venue.id] || VENUE_EXTRA_DETAILS[1]
  const arExtra = VENUE_EXTRA_DETAILS_AR[venue.id] || VENUE_EXTRA_DETAILS_AR[1]
  const extra = {
    ...rawExtra,
    address: isRtl ? arExtra.address : rawExtra.address,
    hours: isRtl ? arExtra.hours : rawExtra.hours,
    priceRange: isRtl ? arExtra.priceRange : rawExtra.priceRange,
  }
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
      className={`group relative cursor-pointer rounded-2xl transition-all duration-300 bg-white dark:bg-slate-900 flex flex-col justify-between border overflow-hidden outline-hidden ${
        selected
          ? 'border-indigo-600 dark:border-indigo-500 ring-2 ring-indigo-600/30 dark:ring-indigo-500/40 shadow-lg bg-indigo-50/10 dark:bg-indigo-950/20'
          : 'border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-xl'
      }`}
      aria-selected={selected}
    >
      {/* ── 1. Image Preview with Darkening Dim & Text Overlay on Hover ── */}
      <div className="relative h-60 w-full bg-slate-900 overflow-hidden">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={venue.name}
            className={`w-full h-full object-cover transition-all duration-300 ${
              isHovered ? 'scale-105 brightness-[0.22] blur-[1px]' : 'brightness-[0.92]'
            }`}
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
          {/* Top Row: Address + Price Range (pe-10 so it doesn't overlap the bookmark icon) */}
          <div className="space-y-1.5 border-b border-white/15 pb-2.5 pe-10">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-indigo-300 flex items-center gap-1 font-mono truncate">
                <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">{extra.address}</span>
              </span>
              <span className="font-mono text-emerald-300 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30 shrink-0 ms-2">
                {extra.priceRange}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-mono">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>{extra.hours}</span>
            </div>
          </div>

          {/* Middle: Amenities Checklist Tags */}
          <div className="space-y-1.5 py-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
              {t('featuresAndAmenities')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {extra.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 backdrop-blur-xs text-[11px] text-slate-200 border border-white/10"
                >
                  <Check className="w-2.5 h-2.5 text-emerald-400" />
                  {translateAmenity(amenity, language)}
                </span>
              ))}
            </div>
          </div>

          {/* Bottom Row: Crowd Signal + Directions Link */}
          <div className="pt-2 border-t border-white/15 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                {t('liveCrowd')}:
                <strong className="text-white capitalize font-bold ms-1">
                  {crowd ? (crowd.level === 'quiet' ? t('crowdQuiet') : crowd.level === 'moderate' ? t('crowdModerate') : t('crowdBusy')) : t('unreported')}
                </strong>
              </span>
              {crowd && (
                <span className="text-[10px] text-slate-400 font-mono">
                  {formatRelative(crowd.reportedAt, undefined, isRtl)}
                </span>
              )}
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
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 font-mono">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              {t('verified')}
            </span>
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

          <span className="text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
            <span>{selected ? t('highlightedOnMap') : t('viewPlace')}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180" />
          </span>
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
