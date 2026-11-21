const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

// "2026-11-13T17:40:00Z" -> "13 Nov 2026"
export function formatDate(iso: string, isAr: boolean = false): string {
  const d = new Date(iso)
  const months = isAr ? MONTHS_AR : MONTHS_EN
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
}

// Recent times as "just now", "25 min ago", "3 h ago".
// Anything older than a day falls back to the date.
// `now` is a parameter so the function is easy to test.
export function formatRelative(iso: string, now: Date = new Date(), isAr: boolean = false): string {
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return isAr ? 'الآن' : 'just now'
  if (minutes < 60) return isAr ? `منذ ${minutes} دقيقة` : `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return isAr ? `منذ ${hours} ساعة` : `${hours} h ago`
  return formatDate(iso, isAr)
}