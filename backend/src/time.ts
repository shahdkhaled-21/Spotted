/** Opening hours and "open now" always use Cairo local time. */
export const TIME_ZONE = 'Africa/Cairo';

const WEEKDAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/**
 * Returns the weekday (0 = Sunday ... 6 = Saturday) and the time of day
 * ("HH:MM:SS") in Cairo for the given instant. Intl handles Egypt's
 * daylight-saving changes for us.
 */
export function cairoClock(date: Date): { weekday: number; time: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return {
    weekday: WEEKDAYS[get('weekday')],
    time: `${get('hour')}:${get('minute')}:${get('second')}`,
  };
}
