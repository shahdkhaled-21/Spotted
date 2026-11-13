import type { CrowdInfo, CrowdLevel, OpeningHoursEntry, Provenanced } from '../types/venue'

// Same default as the backend's CROWD_STALE_MINUTES (handoff doc, section 2).
export const CROWD_STALE_MINUTES = 120

// Times are relative to "now", so a "25 minutes ago" report is still 25 minutes old
// whenever you open the app, and the stale venue always stays stale.
export const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString()
export const daysAgo = (d: number) => minutesAgo(d * 24 * 60)

// A labelled information group that has data.
export function labelled<T>(
  value: T,
  quality: 'verified' | 'estimated' | 'user_reported' | 'simulated',
  updatedAt: string,
  sourceNote: string | null = null,
): Provenanced<T> {
  return { value, quality, updatedAt, sourceNote }
}

// A group with no data (contract rule 4.5.1): value null, label "unavailable".
export function unavailable<T>(): Provenanced<T> {
  return { value: null, quality: 'unavailable', updatedAt: null, sourceNote: null }
}

// The crowd group, built from the latest report. isStale is worked out here
// the same way the server does it.
export function crowd(level: CrowdLevel, minutes: number): Provenanced<CrowdInfo> {
  const reportedAt = minutesAgo(minutes)
  return labelled(
    { level, reportedAt, isStale: minutes > CROWD_STALE_MINUTES },
    'user_reported',
    reportedAt,
  )
}

// Opening hours for all 7 days (0 = Sunday). Pass a weekday number to close that day.
export function weekHours(
  opensAt: string,
  closesAt: string,
  closedDay?: number,
): OpeningHoursEntry[] {
  return ([0, 1, 2, 3, 4, 5, 6] as const).map((weekday) =>
    weekday === closedDay
      ? { weekday, opensAt: null, closesAt: null, isClosed: true }
      : { weekday, opensAt, closesAt, isClosed: false },
  )
}