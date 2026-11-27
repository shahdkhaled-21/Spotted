/**
 * The page to return to after logging in (from ?next=).
 * Only paths inside this app are accepted, so a crafted link cannot send the user to another site.
 */
export function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return '/'
  if (raw === '/login' || raw === '/signup' || raw === '/register') return '/'
  return raw
}