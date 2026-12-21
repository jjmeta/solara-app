import type { MembershipTier, TierCode, VisitLedgerEntry } from './types'

export const TIERS: Record<TierCode, MembershipTier> = {
  home_passport: {
    code: 'home_passport',
    name: 'SOLARA Home + Global Passport',
    reciprocalVisitsPerClubPerYear: 14,
    hotelDiscountPct: 15,
    foundingNightsPerYear: 0,
  },
  founding_global: {
    code: 'founding_global',
    name: 'SOLARA Founding Global',
    reciprocalVisitsPerClubPerYear: null,
    hotelDiscountPct: 20,
    foundingNightsPerYear: 2,
  },
}

export function hotelDiscountPct(tier: TierCode): number {
  return TIERS[tier].hotelDiscountPct
}

export function foundingNightsAllowance(tier: TierCode): number {
  return TIERS[tier].foundingNightsPerYear
}

export function visitAllowance(tier: TierCode): number | null {
  return TIERS[tier].reciprocalVisitsPerClubPerYear
}

export function visitsUsed(
  ledger: VisitLedgerEntry[],
  memberId: string,
  clubId: string,
  year: number,
): number {
  return ledger
    .filter((e) => e.memberId === memberId && e.clubId === clubId && e.year === year)
    .reduce((sum, e) => sum + e.delta, 0)
}

export function remainingVisits(
  tier: TierCode,
  ledger: VisitLedgerEntry[],
  memberId: string,
  clubId: string,
  year: number,
): number | null {
  const allowance = visitAllowance(tier)
  if (allowance === null) return null
  return Math.max(0, allowance - visitsUsed(ledger, memberId, clubId, year))
}

export function canBookReciprocalVisit(
  tier: TierCode,
  ledger: VisitLedgerEntry[],
  memberId: string,
  clubId: string,
  homeClubId: string,
  year: number,
): { ok: boolean; remaining: number | null; reason?: string } {
  if (clubId === homeClubId) return { ok: true, remaining: remainingVisits(tier, ledger, memberId, clubId, year) }
  const remaining = remainingVisits(tier, ledger, memberId, clubId, year)
  if (remaining === null) return { ok: true, remaining: null }
  if (remaining <= 0) {
    return {
      ok: false,
      remaining: 0,
      reason: 'Your reciprocal visits for this club are complete for the year.',
    }
  }
  return { ok: true, remaining }
}

export function membershipAllowsAccess(status: 'active' | 'frozen' | 'lapsed'): boolean {
  return status === 'active'
}
