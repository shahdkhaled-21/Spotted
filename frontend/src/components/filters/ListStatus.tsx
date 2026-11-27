import { focusRing } from './styles'

interface Props {
  status: 'loading' | 'ready' | 'error'
  message: string
  noun: string
  onRetry: () => void
}

export default function ListStatus({ status, message, noun, onRetry }: Props) {
  if (status === 'loading') {
    return <p className="text-xs text-slate-600 dark:text-slate-400">Loading {noun}…</p>
  }
  if (status === 'error') {
    return (
      <div role="alert" className="text-xs text-red-700 dark:text-red-300">
        <p>Could not load {noun}. {message}</p>
        <button
          type="button"
          onClick={onRetry}
          className={`mt-1 min-h-[44px] cursor-pointer rounded-lg border border-red-300 px-3 font-bold dark:border-red-800 ${focusRing}`}
        >
          Try again
        </button>
      </div>
    )
  }
  return null
}
