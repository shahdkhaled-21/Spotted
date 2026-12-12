import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { deleteComparison, getComparisons } from '../api/account'
import type { SavedComparison } from '../types/venue'
import { useThemeLanguage } from '../context/themeLanguageState'
import { clearCompare, setCompareIds } from '../utils/compareStorage'

/** Lists the comparisons the logged-in user saved. Open puts the venues back in Compare. */
export default function SavedComparisons() {
  const { isRtl } = useThemeLanguage()
  const navigate = useNavigate()
  const [items, setItems] = useState<SavedComparison[]>([])

  const load = useCallback(() => {
    getComparisons()
      .then((res) => setItems(res.data))
      .catch(() => setItems([]))
  }, [])

  useEffect(() => {
    load()
    window.addEventListener('comparisons-updated', load)
    return () => window.removeEventListener('comparisons-updated', load)
  }, [load])

  if (items.length === 0) return null

  const open = (c: SavedComparison) => {
    clearCompare()
    setCompareIds(c.venues.map((v) => v.id))
    navigate('/compare')
  }

  const remove = async (c: SavedComparison) => {
    const ok = window.confirm(
      isRtl ? 'هل تريد حذف هذه المقارنة؟' : 'Delete this saved comparison?'
    )
    if (!ok) return
    await deleteComparison(c.id).catch(() => {})
    load()
  }

  return (
    <section
      aria-label={isRtl ? 'المقارنات المحفوظة' : 'Saved comparisons'}
      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-4 shadow-xs space-y-3"
    >
      <h2 className="text-sm font-black text-slate-900 dark:text-slate-100">
        {isRtl ? 'المقارنات المحفوظة' : 'Saved comparisons'}
      </h2>
      <ul className="space-y-2">
        {items.map((c) => (
          <li
            key={c.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs border border-slate-100 dark:border-slate-800 rounded-lg p-3"
          >
            <span className="text-slate-700 dark:text-slate-300">
              <strong>{c.name || (isRtl ? 'مقارنة' : 'Comparison')}</strong>
              {': '}
              {c.venues.map((v) => v.name).join(' · ')}
            </span>
            <span className="flex gap-2">
              <button
                type="button"
                onClick={() => open(c)}
                className="px-3 py-2 min-h-11 rounded-lg bg-indigo-700 text-white font-bold cursor-pointer"
              >
                {isRtl ? 'فتح' : 'Open'}
              </button>
              <button
                type="button"
                onClick={() => remove(c)}
                className="px-3 py-2 min-h-11 rounded-lg border border-rose-200 text-rose-700 dark:text-rose-300 font-bold cursor-pointer"
              >
                {isRtl ? 'حذف' : 'Delete'}
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
