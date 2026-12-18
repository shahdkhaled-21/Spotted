import { useVenueFilters, type ActiveFilter, type VenueFilters } from '../hooks/useVenueFilters'
import AmenityFilter from './filters/AmenityFilter'
import CategoryFilter from './filters/CategoryFilter'
import DistanceFilter from './filters/DistanceFilter'
import PriceFilter from './filters/PriceFilter'
import { OpenNowToggle, SearchFilter } from './filters/SimpleFilters'
import { focusRing } from './filters/styles'
import { useThemeLanguage } from '../context/themeLanguageState'

export interface ReferencePoint {
  lat: number
  lng: number
  label?: string
}

interface Props {
  /** Number of places the current filters return. null while loading. */
  resultCount: number | null
  /** Map centre or the user's location. null = distance filter is disabled. */
  referencePoint: ReferencePoint | null
  /** Mobile sheet: called by the "Show N places" button. Omit on desktop (filters apply at once). */
  onApply?: () => void
}

// When nothing matches, name ONE specific filter the person can relax (wireframe 02).
function pickFilterToRelax(active: ActiveFilter[]): ActiveFilter | null {
  const order: (keyof VenueFilters)[] = ['amenities', 'openNow', 'maxDistanceKm', 'priceMin', 'category', 'q']
  for (const key of order) {
    const matches = active.filter((f) => f.key === key)
    if (matches.length > 0) return matches[matches.length - 1]
  }
  return null
}

export default function FilterPanel({ resultCount, referencePoint, onApply }: Props) {
  const { t } = useThemeLanguage()
  const { filters, setFilters, removeFilter, clearAll, activeFilters, count } = useVenueFilters()

  const distanceOn = filters.maxDistanceKm !== undefined
  const needsLatLng = (sort: VenueFilters['sort'], km: number | undefined) => sort === 'distance' || km !== undefined

  const toggleDistance = (on: boolean) => {
    if (on && referencePoint) {
      setFilters({ lat: referencePoint.lat, lng: referencePoint.lng, maxDistanceKm: 3 })
    } else {
      setFilters(
        needsLatLng(filters.sort, undefined)
          ? { maxDistanceKm: undefined }
          : { maxDistanceKm: undefined, lat: undefined, lng: undefined },
      )
    }
  }

  const relax = resultCount === 0 ? pickFilterToRelax(activeFilters) : null
  const countText =
    resultCount === null
      ? t('updatingResults')
      : resultCount === 1
        ? t('onePlace')
        : t('nPlaces').replace('{n}', String(resultCount))
  const applyText =
    resultCount === null
      ? t('showPlaces')
      : resultCount === 1
        ? t('showOnePlace')
        : t('showNPlaces').replace('{n}', String(resultCount))

  return (
    <section
      aria-label={t('filtersTitle')}
      className="grid gap-6 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          {t('filtersTitle')}
          {count > 0 ? ` (${count})` : ''}
        </h2>
        {count > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className={`min-h-[44px] cursor-pointer rounded-lg px-3 text-xs font-bold text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950 ${focusRing}`}
          >
            {t('filterClearAll')}
          </button>
        )}
      </div>

      <SearchFilter value={filters.q} onChange={(q) => setFilters({ q })} />
      <CategoryFilter
        selected={filters.category ?? []}
        onChange={(next) => setFilters({ category: next.length > 0 ? next : undefined })}
      />
      <PriceFilter priceMin={filters.priceMin} priceMax={filters.priceMax} onChange={setFilters} />
      <AmenityFilter
        selected={filters.amenities ?? []}
        onChange={(next) => setFilters({ amenities: next.length > 0 ? next : undefined })}
      />
      <OpenNowToggle checked={filters.openNow === true} onChange={(on) => setFilters({ openNow: on || undefined })} />
      <DistanceFilter
        value={filters.maxDistanceKm}
        enabled={referencePoint !== null || distanceOn}
        referenceLabel={referencePoint?.label}
        onToggle={toggleDistance}
        onChange={(km) => setFilters({ maxDistanceKm: km })}
      />

      <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <p role="status" aria-live="polite" className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {countText}
        </p>

        {resultCount === 0 && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
            <p className="font-bold">{t('noMatchTitle')}</p>
            {relax ? (
              <>
                <p className="mt-1">
                  {t('tryRemoving')} “{relax.label}”.
                </p>
                <button
                  type="button"
                  onClick={() => removeFilter(relax)}
                  className={`mt-2 min-h-[44px] cursor-pointer rounded-lg border border-amber-700 px-3 font-bold ${focusRing}`}
                >
                  {t('removeWord')} “{relax.label}”
                </button>
              </>
            ) : (
              <p className="mt-1">{t('noPlacesNow')}</p>
            )}
          </div>
        )}

        {onApply && (
          <button
            type="button"
            onClick={onApply}
            className={`min-h-[44px] w-full cursor-pointer rounded-lg bg-indigo-700 px-4 text-sm font-bold text-white hover:bg-indigo-800 ${focusRing}`}
          >
            {applyText}
          </button>
        )}
      </div>
    </section>
  )
}
