import { useEffect, useId, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useFocusTrap } from '../hooks/useFocusTrap'

interface Props {
  open: boolean
  title: string
  closeLabel: string
  onClose: () => void
  children: ReactNode
}

// Full-screen dialog used for the mobile filter sheet (H-5, step 2).
// Focus is trapped inside, Escape closes it, the page behind does not scroll,
// and focus returns to the button that opened it.
export default function FullScreenSheet({ open, title, closeLabel, onClose, children }: Props) {
  const titleId = useId()
  const dialogRef = useFocusTrap(open, onClose)

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  if (!open) return null

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="fixed inset-0 z-[2000] flex flex-col bg-slate-50 dark:bg-slate-950"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
        <h2 id={titleId} className="text-lg font-bold text-slate-900 dark:text-white">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
    </div>
  )
}