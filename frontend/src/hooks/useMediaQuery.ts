import { useSyncExternalStore } from 'react'
 
// Follows a CSS media query (for example "(max-width: 767px)") and re-renders when it changes.
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false, // server render: assume no match
  )
}
 
// True when the person asked the system for less motion (H-1, step 4).
export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')
 
// True below the tablet breakpoint used by the mobile Explore layout (H-5).
export const useIsMobile = () => useMediaQuery('(max-width: 767px)')
 