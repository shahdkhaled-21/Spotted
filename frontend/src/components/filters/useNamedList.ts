import { useCallback, useEffect, useState } from 'react'

type Fetcher = () => Promise<{ data: { id: number; name: string }[] }>

// Loads a list of names from the API (or the mock router) with loading, error and retry.
export function useNamedList(fetcher: Fetcher) {
  const [names, setNames] = useState<string[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false // ignore answers that arrive after unmount or retry
    fetcher()
      .then((res) => {
        if (cancelled) return
        setNames(res.data.map((item) => item.name))
        setStatus('ready')
      })
      .catch((e: unknown) => {
        if (cancelled) return
        setMessage(e instanceof Error ? e.message : 'Something went wrong.')
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [fetcher, attempt])

  const retry = useCallback(() => {
    setStatus('loading')
    setAttempt((n) => n + 1)
  }, [])

  return { names, status, message, retry }
}
