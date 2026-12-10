const LAST_EXPLORE_URL_KEY = 'spotted_last_explore_url'

export function saveLastExploreUrl(url: string): void {
  try {
    sessionStorage.setItem(LAST_EXPLORE_URL_KEY, url)
  } catch {
    // ignore storage errors
  }
}

export function getLastExploreUrl(): string {
  try {
    const saved = sessionStorage.getItem(LAST_EXPLORE_URL_KEY)
    if (saved && saved.startsWith('/')) return saved
  } catch {
    // ignore storage errors
  }
  return '/'
}
