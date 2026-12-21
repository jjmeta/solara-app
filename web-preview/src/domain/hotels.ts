import { foundingNightsAllowance, hotelDiscountPct } from './membership'
import type { RateCode, TierCode } from './types'

/** Shoulder / off-peak months for founding nights (May, June, September, October, November). */
const SHOULDER_MONTHS = new Set([5, 6, 9, 10, 11])

export function isShoulderOrOffPeak(isoDate: string): boolean {
  const month = Number(isoDate.slice(5, 7))
  return SHOULDER_MONTHS.has(month)
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const start = Date.parse(`${checkIn}T00:00:00Z`)
  const end = Date.parse(`${checkOut}T00:00:00Z`)
  return Math.max(0, Math.round((end - start) / 86_400_000))
}

export function foundingNightsEligible(input: {
  tier: TierCode
  checkIn: string
  checkOut: string
  foundingNightsUsedThisYear: number
}): { eligible: boolean; nights: number; reason?: string } {
  const allowance = foundingNightsAllowance(input.tier)
  if (allowance <= 0) {
    return { eligible: false, nights: 0, reason: 'Founding nights are reserved for Founding Global members.' }
  }
  const remaining = Math.max(0, allowance - input.foundingNightsUsedThisYear)
  if (remaining <= 0) {
    return { eligible: false, nights: 0, reason: 'This year’s founding nights have already been used.' }
  }
  if (!isShoulderOrOffPeak(input.checkIn) || !isShoulderOrOffPeak(input.checkOut === input.checkIn ? input.checkIn : shiftDate(input.checkOut, -1))) {
    return {
      eligible: false,
      nights: 0,
      reason: 'Founding nights apply only on shoulder or off-peak dates. The member rate is available instead.',
    }
  }
  const stayNights = nightsBetween(input.checkIn, input.checkOut)
  const nights = Math.min(remaining, stayNights)
  return { eligible: nights > 0, nights }
}

export function quoteStay(input: {
  tier: TierCode
  baseRate: number
  checkIn: string
  checkOut: string
  useFoundingNights: boolean
  foundingNightsUsedThisYear: number
}): {
  nights: number
  rateCode: RateCode
  discountPct: number
  foundingNightsUsed: number
  total: number
  nightlyMemberRate: number
} {
  const nights = nightsBetween(input.checkIn, input.checkOut)
  const discountPct = hotelDiscountPct(input.tier)
  const nightlyMemberRate = roundMoney(input.baseRate * (1 - discountPct / 100))
  const founding = foundingNightsEligible({
    tier: input.tier,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    foundingNightsUsedThisYear: input.foundingNightsUsedThisYear,
  })
  if (input.useFoundingNights && founding.eligible) {
    const paidNights = Math.max(0, nights - founding.nights)
    return {
      nights,
      rateCode: 'founding_night',
      discountPct,
      foundingNightsUsed: founding.nights,
      total: roundMoney(paidNights * nightlyMemberRate),
      nightlyMemberRate,
    }
  }
  return {
    nights,
    rateCode: 'member',
    discountPct,
    foundingNightsUsed: 0,
    total: roundMoney(nights * nightlyMemberRate),
    nightlyMemberRate,
  }
}

export function shiftDate(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100
}
