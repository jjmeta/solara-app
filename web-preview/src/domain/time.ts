export function greetingForHour(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function hourInTimeZone(date: Date, timeZone: string): number {
  const hour = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    hour12: false,
    timeZone,
  }).format(date)
  return Number(hour)
}

export function formatTimeInZone(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone,
  }).format(new Date(iso))
}

export function formatDayLabel(isoDate: string): { dow: string; day: string } {
  const d = new Date(`${isoDate}T12:00:00Z`)
  const dow = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' })
    .format(d)
    .toUpperCase()
  const day = String(d.getUTCDate())
  return { dow, day }
}

export function formatTripRange(startsOn: string, endsOn: string): string {
  const start = new Date(`${startsOn}T12:00:00Z`)
  const end = new Date(`${endsOn}T12:00:00Z`)
  const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(start)
  return `${start.getUTCDate()}–${end.getUTCDate()} ${month}`
}

/** Demo calendar pinned to the mockup week: Monday 11 May 2026. */
export const DEMO_WEEK = ['2026-05-11', '2026-05-12', '2026-05-13', '2026-05-14', '2026-05-15']
export const DEMO_TODAY = '2026-05-13'
export const DEMO_NOW_ISO = '2026-05-13T05:41:00.000Z' // 09:41 in Dubai
