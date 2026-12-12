export type MapListView = 'map' | 'list'

interface Props {
  view: MapListView
  onChange: (view: MapListView) => void
  mapLabel: string
  listLabel: string
}

// "Map | List" switch: the agreed fallback when the bottom sheet takes too long (H-5, step 1).
export default function MapListSwitch({ view, onChange, mapLabel, listLabel }: Props) {
  const button = (value: MapListView, label: string) => {
    const selected = view === value
    return (
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => onChange(value)}
        className={`min-h-[44px] min-w-[72px] cursor-pointer px-4 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-600 ${
          selected
            ? 'bg-indigo-700 text-white'
            : 'bg-white text-slate-800 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
        }`}
      >
        {selected && <span aria-hidden="true">✓ </span>}
        {label}
      </button>
    )
  }

  return (
    <div role="group" className="inline-flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600">
      {button('map', mapLabel)}
      {button('list', listLabel)}
    </div>
  )
}