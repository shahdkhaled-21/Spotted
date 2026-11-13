import type { OpeningHoursEntry } from '../types/venue'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// The current weekday (0 = Sunday) and time ("HH:mm") in Cairo,
// whatever time zone the browser is in.
function cairoNow(now: Date): { weekday: number; time: string } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return { weekday: WEEKDAYS.indexOf(get('weekday')), time: `${get('hour')}:${get('minute')}` }
}

// true / false, or null when the hours are unavailable (so the UI never says "Closed").
export function computeOpenNow(
  hours: OpeningHoursEntry[] | null,
  now: Date = new Date(),
): boolean | null {
  if (!hours) return null
  const { weekday, time } = cairoNow(now)
  const today = hours.find((h) => h.weekday === weekday)
  const yesterday = hours.find((h) => h.weekday === (weekday + 6) % 7)

  // Open from today's opening time (until closing, or past midnight if closesAt < opensAt).
  let openToday = false
  if (today && !today.isClosed && today.opensAt && today.closesAt) {
    const overnight = today.closesAt < today.opensAt
    openToday = overnight
      ? time >= today.opensAt
      : time >= today.opensAt && time < today.closesAt
  }

  // Still open after midnight from yesterday's overnight hours (for example until 01:00).
  let openFromYesterday = false
  if (yesterday && !yesterday.isClosed && yesterday.opensAt && yesterday.closesAt) {
    openFromYesterday = yesterday.closesAt < yesterday.opensAt && time < yesterday.closesAt
  }

  return openToday || openFromYesterday
}