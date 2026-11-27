import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import LoadingSkeleton from '../components/LoadingSkeleton'
import { useAuth } from './useAuth'

/** Route guard: guests are sent to /login?next=<this page>, and come back after logging in. */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <LoadingSkeleton variant="list" count={1} label="Checking your session..." />
  }
  if (status === 'signedOut') {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  return <>{children}</>
}