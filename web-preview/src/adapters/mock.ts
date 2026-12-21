import { CAFE_MENU, HOTELS, SEED_OCCUPANCY, SEED_PASSES, SEED_STAY } from '../data/seed'
import { isShoulderOrOffPeak, shiftDate } from '../domain/hotels'
import type {
  AccessPass,
  CafeOrder,
  CafeOrderInput,
  DateRange,
  HotelStay,
  MemberPreferences,
  MembershipStatus,
  Money,
  OccupancyLevel,
  UnlockTarget,
} from '../domain/types'
import type {
  AccessKeyAdapter,
  IntegrationLogEntry,
  OccupancyAdapter,
  PaymentAdapter,
  PmsAdapter,
  PosAdapter,
} from './types'

export interface MockRuntime {
  latencyMs: number
  membershipStatus: MembershipStatus
  offline: boolean
  occupancyOverride: OccupancyLevel | null
  suiteReady: boolean
  log: IntegrationLogEntry[]
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function record(runtime: MockRuntime, adapter: string, method: string, detail: string) {
  runtime.log.unshift({
    at: new Date().toISOString(),
    adapter,
    method,
    detail,
  })
  runtime.log = runtime.log.slice(0, 40)
}

export function createMockRuntime(): MockRuntime {
  return {
    latencyMs: 280,
    membershipStatus: 'active',
    offline: false,
    occupancyOverride: null,
    suiteReady: true,
    log: [],
  }
}

export function createMockAccessAdapter(runtime: MockRuntime, passes: AccessPass[]): AccessKeyAdapter {
  let store = [...passes]
  return {
    async listPasses(memberId) {
      await wait(runtime.latencyMs)
      record(runtime, 'access', 'listPasses', memberId)
      return store.filter((p) => p.memberId === memberId)
    },
    async provisionToWallet(passId, platform) {
      await wait(runtime.latencyMs)
      record(runtime, 'access', 'provisionToWallet', `${passId}:${platform}`)
      return { added: true }
    },
    async unlock(passId, target: UnlockTarget) {
      await wait(runtime.latencyMs)
      record(runtime, 'access', 'unlock', `${passId}:${target}`)
      if (runtime.membershipStatus !== 'active') {
        return {
          ok: false,
          target,
          offline: runtime.offline,
          message: 'This key is resting. Concierge can restore access.',
        }
      }
      const pass = store.find((p) => p.id === passId)
      if (!pass || pass.status !== 'active') {
        return { ok: false, target, offline: runtime.offline, message: 'This pass is no longer active.' }
      }
      return {
        ok: true,
        target,
        offline: runtime.offline,
        message: runtime.offline
          ? 'Unlocked with the cached pass. Occupancy will refresh when the club is online.'
          : 'Welcome back. The door is open.',
      }
    },
    async revoke(passId, reason) {
      await wait(runtime.latencyMs)
      record(runtime, 'access', 'revoke', `${passId}:${reason}`)
      store = store.map((p) => (p.id === passId ? { ...p, status: 'revoked' } : p))
    },
    async reissue(memberId, deviceId) {
      await wait(runtime.latencyMs)
      record(runtime, 'access', 'reissue', `${memberId}:${deviceId}`)
      store = store.map((p) =>
        p.memberId === memberId ? { ...p, status: 'active', deviceId, id: `${p.id}-reissued` } : p,
      )
      return store.filter((p) => p.memberId === memberId)
    },
  }
}

export function createMockPmsAdapter(runtime: MockRuntime, stays: HotelStay[]): PmsAdapter {
  let store = [...stays]
  return {
    async searchAvailability(propertyId, range, guests) {
      await wait(runtime.latencyMs)
      record(runtime, 'pms', 'searchAvailability', `${propertyId}:${range.start}:${guests}`)
      const property = HOTELS.find((h) => h.id === propertyId)
      return [
        {
          id: `${propertyId}-suite`,
          propertyId,
          name: 'Garden Suite',
          nightlyRate: property?.baseRate ?? 500,
          currency: property?.currency ?? 'EUR',
        },
      ]
    },
    async getRates(propertyId, range: DateRange) {
      await wait(runtime.latencyMs)
      record(runtime, 'pms', 'getRates', `${propertyId}:${range.start}`)
      const property = HOTELS.find((h) => h.id === propertyId)
      const rates = []
      let cursor = range.start
      while (cursor < range.end) {
        rates.push({
          propertyId,
          date: cursor,
          nightlyRate: property?.baseRate ?? 500,
          shoulderOrOffPeak: isShoulderOrOffPeak(cursor),
        })
        cursor = shiftDate(cursor, 1)
      }
      return rates
    },
    async createReservation(input) {
      await wait(runtime.latencyMs)
      record(runtime, 'pms', 'createReservation', input.propertyId)
      const property = HOTELS.find((h) => h.id === input.propertyId)
      const stay: HotelStay = {
        id: `stay-${Date.now()}`,
        memberId: input.memberId,
        propertyId: input.propertyId,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        suiteNumber: '12',
        rateCode: input.rateCode,
        baseRate: property?.baseRate ?? 500,
        discountPct: 15,
        foundingNightsUsed: input.rateCode === 'founding_night' ? 2 : 0,
        status: 'booked',
        suiteReady: false,
        mobileKeyActive: false,
      }
      store = [...store, stay]
      return stay
    },
    async cancelReservation(stayId) {
      await wait(runtime.latencyMs)
      record(runtime, 'pms', 'cancelReservation', stayId)
      store = store.map((s) => (s.id === stayId ? { ...s, status: 'cancelled' } : s))
    },
    async mobileCheckIn(stayId) {
      await wait(runtime.latencyMs)
      record(runtime, 'pms', 'mobileCheckIn', stayId)
      const stay = store.find((s) => s.id === stayId) ?? SEED_STAY
      return { suiteReady: runtime.suiteReady, suiteNumber: stay.suiteNumber }
    },
    async pushPreferences(stayId, prefs: MemberPreferences) {
      await wait(runtime.latencyMs)
      record(runtime, 'pms', 'pushPreferences', `${stayId}:${prefs.pillow}`)
    },
  }
}

export function createMockPosAdapter(runtime: MockRuntime): PosAdapter {
  const orders = new Map<string, CafeOrder>()
  return {
    async getMenu(clubId) {
      await wait(runtime.latencyMs)
      record(runtime, 'pos', 'getMenu', clubId)
      return CAFE_MENU.filter((item) => item.clubId === clubId)
    },
    async placeOrder(order: CafeOrderInput) {
      await wait(runtime.latencyMs)
      record(runtime, 'pos', 'placeOrder', order.clubId)
      const placed: CafeOrder = {
        id: `order-${Date.now()}`,
        memberId: order.memberId,
        clubId: order.clubId,
        items: order.items,
        fulfilment: order.fulfilment,
        fulfilAt: order.fulfilAt,
        total: 0,
        currency: 'EUR',
        status: 'placed',
      }
      orders.set(placed.id, placed)
      return placed
    },
    async getOrderStatus(orderId) {
      await wait(80)
      return orders.get(orderId)?.status ?? 'placed'
    },
  }
}

export function createMockPaymentAdapter(runtime: MockRuntime): PaymentAdapter {
  return {
    async chargeMemberAccount(memberId, amount: Money, ref) {
      await wait(runtime.latencyMs)
      record(runtime, 'payments', 'chargeMemberAccount', `${memberId}:${ref}:${amount.amount}`)
      return { ok: true, paymentId: `pay-${Date.now()}`, amount }
    },
    async payWithWallet(amount, ref) {
      await wait(runtime.latencyMs)
      record(runtime, 'payments', 'payWithWallet', `${ref}:${amount.amount}`)
      return { ok: true, paymentId: `wallet-${Date.now()}`, amount }
    },
    async refund(paymentId) {
      await wait(runtime.latencyMs)
      record(runtime, 'payments', 'refund', paymentId)
      return { ok: true, paymentId, amount: { amount: 0, currency: 'EUR' } }
    },
  }
}

export function createMockOccupancyAdapter(runtime: MockRuntime): OccupancyAdapter {
  return {
    async reading(clubId) {
      await wait(runtime.offline ? 40 : runtime.latencyMs)
      record(runtime, 'occupancy', 'reading', clubId)
      const seed = SEED_OCCUPANCY.find((r) => r.clubId === clubId) ?? SEED_OCCUPANCY[0]
      if (runtime.occupancyOverride) {
        const members =
          runtime.occupancyOverride === 'quiet' ? 18 : runtime.occupancyOverride === 'moderate' ? 31 : 52
        return { ...seed, membersInClub: members, level: runtime.occupancyOverride }
      }
      return seed
    },
  }
}

export function seedPasses(): AccessPass[] {
  return SEED_PASSES.map((p) => ({ ...p }))
}
