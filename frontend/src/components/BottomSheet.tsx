import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

export type SheetState = 'collapsed' | 'half' | 'full'
const ORDER: SheetState[] = ['collapsed', 'half', 'full']

interface Props {
  state: SheetState
  onStateChange: (next: SheetState) => void
  /** Accessible name of the sheet, for example "Results". */
  title: string
  /** Accessible name of the drag handle button. */
  handleLabel: string
  /** Always-visible row under the handle (result count, sort). */
  header?: ReactNode
  /** Height of the collapsed sheet in px. The map should end above this height. */
  collapsedHeight?: number
  /** Space kept free at the top when the sheet is full (the app header height in px). */
  topOffset?: number
  children: ReactNode
}

// Results sheet for the mobile Explore page (H-5). Three heights: collapsed, half, full.
// Works by dragging the handle, by tapping it (cycles the heights), or with the Up and Down arrow keys.
export default function BottomSheet({
  state,
  onStateChange,
  title,
  handleLabel,
  header,
  collapsedHeight = 112,
  topOffset = 64,
  children,
}: Props) {
  const startY = useRef<number | null>(null)
  const dragged = useRef(false)
  const index = ORDER.indexOf(state)

  const move = (delta: number) => {
    const next = ORDER[Math.min(ORDER.length - 1, Math.max(0, index + delta))]
    if (next !== state) onStateChange(next)
  }

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    startY.current = e.clientY
    dragged.current = false
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (startY.current === null) return
    const distance = e.clientY - startY.current
    startY.current = null
    if (Math.abs(distance) >= 48) {
      dragged.current = true // the click that follows must not also cycle the height
      move(distance < 0 ? 1 : -1)
    }
  }

  const onClick = () => {
    if (dragged.current) {
      dragged.current = false
      return
    }
    onStateChange(ORDER[(index + 1) % ORDER.length])
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      move(1)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      move(-1)
    }
  }

  const height =
    state === 'collapsed' ? `${collapsedHeight}px` : state === 'half' ? '50dvh' : `calc(100dvh - ${topOffset}px)`

  return (
    <section
      aria-label={title}
      style={{ height }}
      // Heights animate, unless the person asked for less motion (H-1, step 4).
      className="fixed inset-x-0 bottom-0 z-[1100] flex flex-col rounded-t-2xl border-t border-slate-200 bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.15)] transition-[height] duration-200 motion-reduce:transition-none dark:border-slate-700 dark:bg-slate-900"
    >
      <button
        type="button"
        aria-label={handleLabel}
        aria-expanded={state !== 'collapsed'}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onClick={onClick}
        onKeyDown={onKeyDown}
        style={{ touchAction: 'none' }}
        className="flex min-h-[44px] w-full cursor-grab items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-600"
      >
        <span className="h-1.5 w-10 rounded-full bg-slate-500" aria-hidden="true" />
      </button>

      {header && <div className="px-4 pb-2">{header}</div>}

      <div className={state === 'collapsed' ? 'hidden' : 'min-h-0 flex-1 overflow-y-auto px-4 pb-6'}>{children}</div>
    </section>
  )
}