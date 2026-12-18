import { useEffect, useRef, useState } from 'react'
import type { VenueFilters } from '../../hooks/useVenueFilters'
import { focusRing, legendClass } from './styles'
import { useThemeLanguage } from '../../context/themeLanguageState'

const baseInputClass = `min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 ${focusRing}`
const inputClass = `w-full ${baseInputClass}`

// Text search (FR-3). Waits 300 ms after typing stops, so the URL and results do not change per key.
export function SearchFilter({ value, onChange }: { value?: string; onChange: (q: string | undefined) => void }) {
  const { t } = useThemeLanguage()
  // draft is what the person is typing right now; null means "show the value from the URL".
  const [draft, setDraft] = useState<string | null>(null)

  // Keep the newest onChange in a ref, so a parent re-render does not restart the 300 ms timer.
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    if (draft === null) return
    const timer = setTimeout(() => {
      onChangeRef.current(draft.trim() || undefined)
      setDraft(null)
    }, 300)
    return () => clearTimeout(timer)
  }, [draft])

  return (
    <div>
      <label htmlFor="filter-search" className={legendClass}>{t('filterSearch')}</label>
      <input
        id="filter-search"
        type="search"
        value={draft ?? value ?? ''}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={t('searchFieldPlaceholder')}
        className={inputClass}
      />
    </div>
  )
}

// Open now switch (FR-7). Venues with unknown hours are left out, and the text says so.
export function OpenNowToggle({ checked, onChange }: { checked: boolean; onChange: (on: boolean) => void }) {
  const { t } = useThemeLanguage()
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <span id="open-now-label" className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('filterOpenNow')}</span>
        <p className="text-xs text-slate-600 dark:text-slate-400">{t('openNowHint')}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby="open-now-label"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-11 min-w-[44px] shrink-0 cursor-pointer items-center rounded-full border px-1 ${focusRing} ${
          checked ? 'w-16 border-indigo-700 bg-indigo-700' : 'w-16 border-slate-400 bg-slate-200 dark:bg-slate-700'
        }`}
      >
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold text-slate-900 transition-transform ${
            checked ? 'translate-x-5 rtl:-translate-x-5' : ''
          }`}
          aria-hidden="true"
        >
          {checked ? t('switchOn') : t('switchOff')}
        </span>
      </button>
    </div>
  )
}

// Sort (FR-21). "Nearest first" needs a reference point, so it is disabled without one.
export function SortSelect({
  value,
  canSortByDistance,
  onChange,
  inline = false,
}: {
  value?: VenueFilters['sort']
  canSortByDistance: boolean
  onChange: (sort: NonNullable<VenueFilters['sort']>) => void
  inline?: boolean
}) {
  const { t } = useThemeLanguage()
  return (
    <div className={inline ? 'flex items-center gap-2' : undefined}>
      <label
        htmlFor="filter-sort"
        className={inline ? 'whitespace-nowrap text-xs font-semibold text-slate-700 dark:text-slate-300' : legendClass}
      >
        {t('filterSortBy')}
      </label>
      <select
        id="filter-sort"
        value={value ?? 'name'}
        onChange={(e) => onChange(e.target.value as NonNullable<VenueFilters['sort']>)}
        className={inline ? baseInputClass : inputClass}
      >
        <option value="name">{t('sortName')}</option>
        <option value="price">{t('sortPrice')}</option>
        <option value="distance" disabled={!canSortByDistance}>
          {t('sortDistance')}
          {canSortByDistance ? '' : t('sortNeedsLocation')}
        </option>
      </select>
    </div>
  )
}
