import { useState, type ReactNode } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useVenueFilters } from '../hooks/useVenueFilters'
import { useThemeLanguage } from '../context/themeLanguageState'
import BottomSheet, { type SheetState } from './BottomSheet'
import FilterPanel, { type ReferencePoint } from './FilterPanel'
import FullScreenSheet from './FullScreenSheet'
import MapListSwitch, { type MapListView } from './MapListSwitch'

const TEXT = {
  en: {
    filters: 'Filters',
    closeFilters: 'Close filters',
    results: 'Results',
    handle: 'Results list. Press to change its height.',
    map: 'Map',
    list: 'List',
    places: 'places',
    place: 'place',
  },
  ar: {
    filters: 'الفلاتر',
    closeFilters: 'إغلاق الفلاتر',
    results: 'النتائج',
    handle: 'قائمة النتائج. اضغط لتغيير الارتفاع.',
    map: 'الخريطة',
    list: 'القائمة',
    places: 'أماكن',
    place: 'مكان',
  },
}

interface Props {
  /** The map, for example <MapView ... />. It must fill its parent (height 100%). */
  map: ReactNode
  /** The results list (the venue cards). */
  list: ReactNode
  resultCount: number | null
  referencePoint: ReferencePoint | null
  /** "sheet": map plus draggable bottom sheet. "switch": simple Map | List switch (fallback). */
  variant?: 'sheet' | 'switch'
  /** Height of the app header in px, used to size the page (default 64). */
  headerHeight?: number
}

// Mobile layout for the Explore page (H-5). Use it under 768 px (see useIsMobile).
export default function MobileExploreLayout({
  map,
  list,
  resultCount,
  referencePoint,
  variant = 'sheet',
  headerHeight = 64,
}: Props) {
  const { count } = useVenueFilters()
  const { isRtl } = useThemeLanguage()
  const text = isRtl ? TEXT.ar : TEXT.en
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sheet, setSheet] = useState<SheetState>('collapsed')
  const [view, setView] = useState<MapListView>('map')

  const countText =
    resultCount === null ? '…' : `${resultCount} ${resultCount === 1 ? text.place : text.places}`

  const filtersButton = (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => setFiltersOpen(true)}
      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-bold text-slate-900 shadow-sm hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
    >
      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
      {text.filters}
      {count > 0 && ` (${count})`}
    </button>
  )

  const filterDialog = (
    <FullScreenSheet
      open={filtersOpen}
      title={text.filters}
      closeLabel={text.closeFilters}
      onClose={() => setFiltersOpen(false)}
    >
      <FilterPanel
        resultCount={resultCount}
        referencePoint={referencePoint}
        onApply={() => setFiltersOpen(false)}
      />
    </FullScreenSheet>
  )

  const pageHeight = { height: `calc(100dvh - ${headerHeight}px)` }

  if (variant === 'switch') {
    return (
      <>
        <div className="flex flex-col" style={pageHeight}>
          <div className="flex items-center justify-between gap-2 p-2">
            {filtersButton}
            <MapListSwitch view={view} onChange={setView} mapLabel={text.map} listLabel={text.list} />
          </div>
          <div className="min-h-0 flex-1">
            {view === 'map' ? map : <div className="h-full overflow-y-auto p-3">{list}</div>}
          </div>
        </div>
        {filterDialog}
      </>
    )
  }

  const collapsedHeight = 112
  return (
    <>
      <div className="relative overflow-hidden" style={pageHeight}>
        {/* The map ends above the collapsed sheet, so the OpenStreetMap credit stays visible. */}
        <div className="absolute inset-x-0 top-0" style={{ bottom: collapsedHeight }}>
          {map}
        </div>
        <div className="absolute start-3 top-3 z-[1000]">{filtersButton}</div>
        <BottomSheet
          state={sheet}
          onStateChange={setSheet}
          title={text.results}
          handleLabel={text.handle}
          collapsedHeight={collapsedHeight}
          topOffset={headerHeight}
          header={<p className="text-sm font-bold text-slate-900 dark:text-slate-100">{countText}</p>}
        >
          {list}
        </BottomSheet>
      </div>
      {filterDialog}
    </>
  )
}