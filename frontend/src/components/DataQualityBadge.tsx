import { useState } from 'react'
import type { DataQualityLabel } from '../types/venue'
import { formatDate, formatRelative } from '../utils/time'
import { LABEL_STYLES } from './dataQualityConfig'

interface Props {
  label: DataQualityLabel
  updatedAt?: string | null
  sourceNote?: string | null
  size?: 'full' | 'compact' // full = profile and compare, compact = list cards
}

export default function DataQualityBadge({
  label,
  updatedAt = null,
  sourceNote = null,
  size = 'full',
}: Props) {
  const [open, setOpen] = useState(false)
  const style = LABEL_STYLES[label]
  const Icon = style.icon

  // Only the full badge shows a time, and never for "simulated" or "unavailable".
  // User reports show how long ago ("25 min ago"), everything else shows a date.
  let when: string | null = null
  if (size === 'full' && updatedAt && label !== 'unavailable' && label !== 'simulated') {
    when = label === 'user_reported' ? formatRelative(updatedAt) : formatDate(updatedAt)
  }

  return (
    <span className="relative inline-block" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {/* The button is 44 x 44 px minimum; the visible chip inside can be smaller. */}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${style.classes}`}
        >
          {Icon ? <Icon size={14} aria-hidden="true" /> : <span aria-hidden="true">≈</span>}
          {style.text}
          {when && <span className="font-normal"> · {when}</span>}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`About the ${style.text} label`}
          className="absolute left-0 top-full z-20 w-64 rounded-md border border-gray-300 bg-white p-3 text-left text-sm text-gray-800 shadow-lg"
        >
          <p>{style.explanation}</p>
          {sourceNote && <p className="mt-2">Source: {sourceNote}</p>}
          {updatedAt && label !== 'unavailable' && (
            <p className="mt-2 text-gray-600">Updated {formatDate(updatedAt)}</p>
          )}
        </div>
      )}
    </span>
  )
}