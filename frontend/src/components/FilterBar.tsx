import { Search, SlidersHorizontal, Sparkles } from 'lucide-react'

export interface FilterState {
  search: string
  category: string
  openNowOnly: boolean
  maxPrice: number | null
}

interface FilterBarProps {
  categories: string[]
  filters: FilterState
  onChange: (updated: Partial<FilterState>) => void
  totalCount: number
  filteredCount: number
}

export default function FilterBar({
  categories,
  filters,
  onChange,
  totalCount,
  filteredCount,
}: FilterBarProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3">
      {/* Top search & quick action row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search venue name, district, or category..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm placeholder:text-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 transition-all font-medium"
          />
          {filters.search && (
            <button
              onClick={() => onChange({ search: '' })}
              className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600 font-semibold"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Open Now quick filter pill */}
          <button
            type="button"
            onClick={() => onChange({ openNowOnly: !filters.openNowOnly })}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border transition-all ${
              filters.openNowOnly
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                filters.openNowOnly ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
              }`}
            />
            <span>Open Now</span>
          </button>

          {/* Quick Price toggle: null -> 1 -> 2 -> 3 -> null */}
          <button
            type="button"
            onClick={() => {
              const nextPrice = filters.maxPrice === null ? 1 : filters.maxPrice === 3 ? null : filters.maxPrice + 1
              onChange({ maxPrice: nextPrice })
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-all ${
              filters.maxPrice !== null
                ? 'bg-indigo-50 text-indigo-800 border-indigo-300 shadow-2xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
            <span>{filters.maxPrice !== null ? `Price: ≤ £${'£'.repeat(filters.maxPrice - 1)}` : 'Any Price'}</span>
          </button>
        </div>
      </div>

      {/* Horizontal Category Scroller */}
      <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          <button
            type="button"
            onClick={() => onChange({ category: 'All' })}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              filters.category === 'All'
                ? 'bg-indigo-700 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-transparent'
            }`}
          >
            All Categories
          </button>

          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onChange({ category: cat })}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                filters.category === cat
                  ? 'bg-indigo-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-slate-500 whitespace-nowrap shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-indigo-500" />
          <span>
            {filteredCount} of {totalCount} places
          </span>
        </div>
      </div>
    </div>
  )
}
