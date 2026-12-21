import type { Booking, ClubSession } from './types'

export const HOLD_MS = 45_000

export function isSessionFull(session: ClubSession, extraHeld = 0, forceFull = false): boolean {
  if (forceFull) return true
  return session.bookedCount + extraHeld >= session.capacity
}

export function remainingPlaces(session: ClubSession, extraHeld = 0): number {
  return Math.max(0, session.capacity - session.bookedCount - extraHeld)
}

export function holdExpiry(now: Date, holdMs = HOLD_MS): string {
  return new Date(now.getTime() + holdMs).toISOString()
}

export function isHoldExpired(booking: Booking, now: Date): boolean {
  if (booking.status !== 'held' || !booking.holdExpiresAt) return false
  return new Date(booking.holdExpiresAt).getTime() <= now.getTime()
}

export function isLateCancellation(
  sessionStartIso: string,
  now: Date,
  windowMinutes: number,
): boolean {
  const start = new Date(sessionStartIso).getTime()
  return start - now.getTime() <= windowMinutes * 60_000
}

export function cancellationPolicyCopy(windowMinutes: number): string {
  const hours = windowMinutes / 60
  const windowLabel = hours >= 1 ? `${hours} hours` : `${windowMinutes} minutes`
  return `Cancellations within ${windowLabel} of the session are late cancellations. The credit is released only when notice is given earlier.`
}

export function waitlistPosition(existingWaitlisted: number): number {
  return existingWaitlisted + 1
}

export function visitorCapReached(
  visitorCount: number,
  cap: number,
  forceCap: boolean,
): boolean {
  return forceCap || visitorCount >= cap
}

export function nearbyAlternativeTimes(startsAt: string): string[] {
  const start = new Date(startsAt)
  const earlier = new Date(start.getTime() - 90 * 60_000)
  const later = new Date(start.getTime() + 90 * 60_000)
  return [earlier.toISOString(), later.toISOString()]
}
