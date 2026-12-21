import { describe, expect, it } from 'vitest'
import {
  canBookReciprocalVisit,
  foundingNightsEligible,
  hotelDiscountPct,
  isHoldExpired,
  isLateCancellation,
  isSessionFull,
  occupancyLevel,
  quoteStay,
  remainingVisits,
  visitsUsed,
} from '../src/domain'
import type { ClubSession, VisitLedgerEntry } from '../src/domain/types'

const ledger: VisitLedgerEntry[] = [
  {
    id: '1',
    memberId: 'm',
    clubId: 'club-lisbon',
    tripId: null,
    bookingId: 'b1',
    visitDate: '2026-03-01',
    year: 2026,
    delta: 1,
  },
]

describe('membership tiers', () => {
  it('gives Tier 1 a 14-visit reciprocal allowance and 15% hotel rate', () => {
    expect(remainingVisits('home_passport', ledger, 'm', 'club-lisbon', 2026)).toBe(13)
    expect(hotelDiscountPct('home_passport')).toBe(15)
  })

  it('gives Tier 2 unlimited visits, 20% hotels, and founding nights', () => {
    expect(remainingVisits('founding_global', ledger, 'm', 'club-lisbon', 2026)).toBeNull()
    expect(hotelDiscountPct('founding_global')).toBe(20)
    expect(foundingNightsEligible({
      tier: 'founding_global',
      checkIn: '2026-05-20',
      checkOut: '2026-05-22',
      foundingNightsUsedThisYear: 0,
    }).eligible).toBe(true)
  })

  it('blocks Tier 1 when the yearly club allowance is used', () => {
    const full = Array.from({ length: 14 }, (_, i) => ({ ...ledger[0], id: String(i), bookingId: `b${i}` }))
    const result = canBookReciprocalVisit('home_passport', full, 'm', 'club-lisbon', 'club-dubai', 2026)
    expect(result.ok).toBe(false)
    expect(visitsUsed(full, 'm', 'club-lisbon', 2026)).toBe(14)
  })

  it('reverses a cancelled visit in the ledger', () => {
    const reversed = [...ledger, { ...ledger[0], id: '2', delta: -1 as const }]
    expect(visitsUsed(reversed, 'm', 'club-lisbon', 2026)).toBe(0)
  })
})

describe('founding nights', () => {
  it('falls back on peak dates', () => {
    const result = foundingNightsEligible({
      tier: 'founding_global',
      checkIn: '2026-08-10',
      checkOut: '2026-08-12',
      foundingNightsUsedThisYear: 0,
    })
    expect(result.eligible).toBe(false)
  })

  it('quotes member rate when founding nights are not used', () => {
    const quote = quoteStay({
      tier: 'home_passport',
      baseRate: 540,
      checkIn: '2026-05-20',
      checkOut: '2026-05-22',
      useFoundingNights: false,
      foundingNightsUsedThisYear: 0,
    })
    expect(quote.nights).toBe(2)
    expect(quote.discountPct).toBe(15)
    expect(quote.total).toBe(918)
  })
})

describe('booking rules', () => {
  const session: ClubSession = {
    id: 's',
    clubId: 'club-dubai',
    kind: 'class',
    title: 'Pilates',
    subtitle: '08:30',
    startsAt: '2026-05-13T04:30:00.000Z',
    endsAt: '2026-05-13T05:20:00.000Z',
    capacity: 8,
    bookedCount: 8,
    creditCost: 1,
    image: '',
    requiresWaiver: false,
    room: 'Studio',
  }

  it('detects a full class and expired holds', () => {
    expect(isSessionFull(session)).toBe(true)
    expect(isHoldExpired({
      id: 'h',
      memberId: 'm',
      sessionId: 's',
      clubId: 'club-dubai',
      status: 'held',
      holdExpiresAt: '2026-05-13T05:00:00.000Z',
      isVisit: false,
      tripId: null,
      createdAt: '2026-05-13T04:00:00.000Z',
      cancelledAt: null,
    }, new Date('2026-05-13T05:01:00.000Z'))).toBe(true)
  })

  it('treats cancellations inside the window as late', () => {
    expect(isLateCancellation('2026-05-13T06:00:00.000Z', new Date('2026-05-13T05:00:00.000Z'), 120)).toBe(true)
    expect(isLateCancellation('2026-05-13T10:00:00.000Z', new Date('2026-05-13T05:00:00.000Z'), 120)).toBe(false)
  })
})

describe('occupancy', () => {
  it('maps door counts to quiet, moderate, and busy', () => {
    expect(occupancyLevel(18)).toBe('quiet')
    expect(occupancyLevel(31)).toBe('moderate')
    expect(occupancyLevel(52)).toBe('busy')
  })
})
