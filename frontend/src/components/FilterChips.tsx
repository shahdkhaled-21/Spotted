import { X } from 'lucide-react'
import type { ActiveFilter } from '../hooks/useVenueFilters'
import { focusRing } from './filters/styles'

interface Props {
  activeFilters: ActiveFilter[]
  resultCount: number | null
  onRemove: (filter: ActiveFilter) => void
  onClearAll: () => void
}

/**
 * Removable chips for active Explore filters, plus a Clear all action and live count.
 */
export default function FilterChips({ activeFilters, resultCount, onRemove, onClearAll }: Props) {
  const countText =
    resultCount === null
      ? 'Updating results…'
      : `${resultCount} ${resultCount === 1 ? 'place' : 'places'} found`

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        role="status"
        aria-live="polite"
        className="text-xs font-semibold text-slate-700 dark:text-slate-300 me-1"
      >
        {countText}
      </span>

      {activeFilters.map((filter) => (
        <button
          key={`${filter.key}-${filter.value ?? filter.label}`}
          type="button"
          onClick={() => onRemove(filter)}
          aria-label={`Remove ${filter.label} filter`}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200 dark:hover:bg-indigo-900 cursor-pointer transition-colors ${focusRing}`}
        >
          <span>{filter.label}</span>
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      ))}

      {activeFilters.length > 0 && (
        <button
          type="button"
          onClick={onClearAll}
          className={`inline-flex min-h-[44px] items-center rounded-lg px-3 text-xs font-bold text-slate-700 underline underline-offset-2 hover:text-indigo-700 dark:text-slate-300 dark:hover:text-indigo-300 cursor-pointer ${focusRing}`}
        >
          Clear all
        </button>
      )}
    </div>
  )
}
