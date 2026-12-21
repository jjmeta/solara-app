import { describe, expect, it } from 'vitest'
import {
  createMockAccessAdapter,
  createMockOccupancyAdapter,
  createMockPaymentAdapter,
  createMockPmsAdapter,
  createMockPosAdapter,
  createMockRuntime,
  seedPasses,
} from '../src/adapters/mock'
import { SEED_STAY } from '../src/data/seed'

describe('adapter contracts', () => {
  it('unlocks an active pass and refuses a frozen membership', async () => {
    const runtime = createMockRuntime()
    runtime.latencyMs = 0
    const access = createMockAccessAdapter(runtime, seedPasses())
    const ok = await access.unlock('pass-dubai-door', 'club_door')
    expect(ok.ok).toBe(true)
    runtime.membershipStatus = 'frozen'
    const blocked = await access.unlock('pass-dubai-door', 'club_door')
    expect(blocked.ok).toBe(false)
  })

  it('keeps the cached pass usable while offline', async () => {
    const runtime = createMockRuntime()
    runtime.latencyMs = 0
    runtime.offline = true
    const access = createMockAccessAdapter(runtime, seedPasses())
    const result = await access.unlock('pass-dubai-door', 'club_door')
    expect(result.ok).toBe(true)
    expect(result.offline).toBe(true)
  })

  it('revokes and reissues passes', async () => {
    const runtime = createMockRuntime()
    runtime.latencyMs = 0
    const access = createMockAccessAdapter(runtime, seedPasses())
    await access.revoke('pass-dubai-door', 'lost')
    const listed = await access.listPasses('member-jeremy')
    expect(listed.find((p) => p.id === 'pass-dubai-door')?.status).toBe('revoked')
    const reissued = await access.reissue('member-jeremy', 'device-2')
    expect(reissued.every((p) => p.status === 'active')).toBe(true)
  })

  it('returns PMS availability, POS menu, payment, and occupancy readings', async () => {
    const runtime = createMockRuntime()
    runtime.latencyMs = 0
    const pms = createMockPmsAdapter(runtime, [{ ...SEED_STAY }])
    const pos = createMockPosAdapter(runtime)
    const payments = createMockPaymentAdapter(runtime)
    const occupancy = createMockOccupancyAdapter(runtime)

    const rooms = await pms.searchAvailability('hotel-comporta', { start: '2026-05-20', end: '2026-05-22' }, 1)
    expect(rooms[0]?.propertyId).toBe('hotel-comporta')
    const menu = await pos.getMenu('club-dubai')
    expect(menu.length).toBeGreaterThan(0)
    const order = await pos.placeOrder({
      memberId: 'member-jeremy',
      clubId: 'club-dubai',
      items: [{ itemId: menu[0].id, quantity: 1, modifierIds: [] }],
      fulfilment: 'pickup',
      fulfilAt: '08:30',
    })
    expect(await pos.getOrderStatus(order.id)).toBe('placed')
    const pay = await payments.chargeMemberAccount('member-jeremy', { amount: 18, currency: 'EUR' }, 'cafe')
    expect(pay.ok).toBe(true)
    runtime.occupancyOverride = 'busy'
    expect((await occupancy.reading('club-dubai')).level).toBe('busy')
  })
})
