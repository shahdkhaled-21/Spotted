import { X } from 'lucide-react'
import type { ActiveFilter, VenueFilters } from '../hooks/useVenueFilters'
import { focusRing } from './filters/styles'
import { SortSelect } from './filters/SimpleFilters'
import { useThemeLanguage } from '../context/themeLanguageState'

interface Props {
  activeFilters: ActiveFilter[]
  resultCount: number | null
  onRemove: (filter: ActiveFilter) => void
  onClearAll: () => void
  sort?: VenueFilters['sort']
  canSortByDistance?: boolean
  onSortChange?: (sort: NonNullable<VenueFilters['sort']>) => void
}

/**
 * Result count with the sort control, and removable chips for active Explore filters plus a Clear all action.
 */
export default function FilterChips({
  activeFilters,
  resultCount,
  onRemove,
  onClearAll,
  sort,
  canSortByDistance = false,
  onSortChange,
}: Props) {
  const { t } = useThemeLanguage()
  const countText =
    resultCount === null
      ? t('updatingResults')
      : resultCount === 1
        ? t('resultFound')
        : t('resultsFound').replace('{n}', String(resultCount))

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span role="status" aria-live="polite" className="text-sm font-bold text-slate-800 dark:text-slate-200">
          {countText}
        </span>

        {onSortChange && (
          <SortSelect inline value={sort} canSortByDistance={canSortByDistance} onChange={onSortChange} />
        )}
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeFilters.map((filter) => (
            <button
              key={`${filter.key}-${filter.value ?? filter.label}`}
              type="button"
              onClick={() => onRemove(filter)}
              aria-label={t('removeFilterAria').replace('{label}', filter.label)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200 dark:hover:bg-indigo-900 cursor-pointer transition-colors ${focusRing}`}
            >
              <span>{filter.label}</span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ))}

          <button
            type="button"
            onClick={onClearAll}
            className={`inline-flex min-h-[44px] items-center rounded-lg px-3 text-xs font-bold text-slate-700 underline underline-offset-2 hover:text-indigo-700 dark:text-slate-300 dark:hover:text-indigo-300 cursor-pointer ${focusRing}`}
          >
            {t('filterClearAll')}
          </button>
        </div>
      )}
    </div>
  )
}
