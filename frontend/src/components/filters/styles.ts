// Shared look for the filter controls (matches the indigo and slate style of ExplorePage).
export const legendClass = 'mb-2 text-sm font-bold text-slate-900 dark:text-slate-100'

export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600'

// 44 px minimum touch target (NFR-1). Selected state is also shown with a check mark by the caller.
export function toggleButtonClass(selected: boolean): string {
  return [
    'inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3.5 text-xs font-bold transition-colors',
    focusRing,
    selected
      ? 'border-indigo-700 bg-indigo-700 text-white'
      : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
  ].join(' ')
}
