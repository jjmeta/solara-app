import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  createMockAccessAdapter,
  createMockOccupancyAdapter,
  createMockPaymentAdapter,
  createMockPmsAdapter,
  createMockPosAdapter,
  createMockRuntime,
  seedPasses,
  type MockRuntime,
} from '../adapters/mock'
import type { AccessKeyAdapter, OccupancyAdapter, PaymentAdapter, PmsAdapter, PosAdapter } from '../adapters/types'
import {
  CAFE_MENU,
  CLUBS,
  DEFAULT_PREFERENCES,
  DEMO_MEMBER,
  HOTELS,
  SEED_BOOKINGS,
  SEED_LEDGER,
  SEED_OCCUPANCY,
  SEED_STAY,
  SEED_TRIP,
  buildSessions,
} from '../data/seed'
import {
  HOLD_MS,
  canBookReciprocalVisit,
  cancellationPolicyCopy,
  foundingNightsEligible,
  holdExpiry,
  isLateCancellation,
  isSessionFull,
  membershipAllowsAccess,
  quoteStay,
  remainingVisits,
  visitorCapReached,
  waitlistPosition,
} from '../domain'
import type {
  AccessPass,
  Booking,
  CafeCartLine,
  CafeOrder,
  ClubSession,
  DemoFlags,
  HotelStay,
  KitSize,
  Member,
  MemberPreferences,
  MembershipStatus,
  OccupancyLevel,
  OccupancyReading,
  SessionKind,
  TierCode,
  Trip,
  UnlockTarget,
  VisitLedgerEntry,
} from '../domain/types'
import { DEMO_NOW_ISO, DEMO_TODAY } from '../domain/time'

export type TabId = 'home' | 'book' | 'passport' | 'hotels'
export type OverlayId =
  | null
  | 'nfc'
  | 'session'
  | 'waiver'
  | 'cafe'
  | 'cafeCart'
  | 'cafeStatus'
  | 'tripNew'
  | 'hotel'
  | 'preferences'
  | 'profile'
  | 'demo'
  | 'concierge'
  | 'lostPhone'
  | 'cancelBooking'

export interface AppState {
  member: Member
  preferences: MemberPreferences
  sessions: ClubSession[]
  bookings: Booking[]
  trips: Trip[]
  stays: HotelStay[]
  passes: AccessPass[]
  ledger: VisitLedgerEntry[]
  occupancy: OccupancyReading[]
  cart: CafeCartLine[]
  lastOrder: CafeOrder | null
  selectedClubId: string
  selectedDay: string
  bookFilter: SessionKind | 'all'
  tab: TabId
  overlay: OverlayId
  selectedSessionId: string | null
  selectedHotelId: string | null
  selectedBookingId: string | null
  travelling: boolean
  demo: DemoFlags
  nfcMessage: string | null
  nfcBusy: boolean
  holdBookingId: string | null
  toast: string | null
  reservedFlashId: string | null
}

interface StoreValue extends AppState {
  clearToast: () => void
  clubs: typeof CLUBS
  hotels: typeof HOTELS
  cafeMenu: typeof CAFE_MENU
  runtime: MockRuntime
  adapters: {
    access: AccessKeyAdapter
    pms: PmsAdapter
    pos: PosAdapter
    payments: PaymentAdapter
    occupancy: OccupancyAdapter
  }
  currentClub: (typeof CLUBS)[number]
  homeClub: (typeof CLUBS)[number]
  occupancyNow: OccupancyReading
  todayBookings: Booking[]
  activeTrip: Trip | undefined
  setTab: (tab: TabId) => void
  openOverlay: (overlay: OverlayId) => void
  closeOverlay: () => void
  setSelectedClub: (clubId: string) => void
  setSelectedDay: (day: string) => void
  setBookFilter: (filter: SessionKind | 'all') => void
  selectSession: (sessionId: string) => void
  selectHotel: (hotelId: string) => void
  tapUnlock: (target?: UnlockTarget) => Promise<void>
  signWaiver: () => void
  beginHold: (sessionId: string) => Promise<{ ok: boolean; message?: string }>
  confirmHold: () => Promise<void>
  joinWaitlist: (sessionId: string) => void
  requestCancel: (bookingId: string) => void
  confirmCancel: () => void
  addToCart: (itemId: string, modifierIds: string[]) => void
  placeCafeOrder: (fulfilAt: string) => Promise<void>
  createTrip: (clubId: string, startsOn: string, endsOn: string, locker: boolean, kit: boolean, kitSize: KitSize) => void
  cancelTrip: (tripId: string) => void
  updateTripRequests: (tripId: string, locker: boolean, kit: boolean, kitSize: KitSize) => void
  bookHotel: (propertyId: string, checkIn: string, checkOut: string, useFounding: boolean) => Promise<void>
  toggleSuiteKey: () => Promise<void>
  savePreferences: (prefs: MemberPreferences) => Promise<void>
  setTier: (tier: TierCode) => void
  setMembershipStatus: (status: MembershipStatus) => void
  setOccupancyOverride: (level: OccupancyLevel | null) => void
  setOffline: (offline: boolean) => void
  setSuiteReady: (ready: boolean) => void
  setVisitorCap: (on: boolean) => void
  setFullClass: (on: boolean) => void
  setTravelling: (on: boolean) => void
  resetDemo: () => void
  revokeLostPhone: () => Promise<void>
  reissuePhone: () => Promise<void>
  remainingForClub: (clubId: string) => number | null
  policyCopy: string
}

const StoreContext = createContext<StoreValue | null>(null)

function initialState(): AppState {
  return {
    member: { ...DEMO_MEMBER },
    preferences: { ...DEFAULT_PREFERENCES },
    sessions: buildSessions(),
    bookings: SEED_BOOKINGS.map((b) => ({ ...b })),
    trips: [{ ...SEED_TRIP }],
    stays: [{ ...SEED_STAY }],
    passes: seedPasses(),
    ledger: SEED_LEDGER.map((e) => ({ ...e })),
    occupancy: SEED_OCCUPANCY.map((o) => ({ ...o })),
    cart: [],
    lastOrder: null,
    selectedClubId: 'club-dubai',
    selectedDay: DEMO_TODAY,
    bookFilter: 'all',
    tab: 'home',
    overlay: null,
    selectedSessionId: null,
    selectedHotelId: null,
    selectedBookingId: null,
    travelling: false,
    demo: {
      occupancyOverride: null,
      offline: false,
      suiteReady: true,
      visitorCap: false,
      fullClass: false,
    },
    nfcMessage: null,
    nfcBusy: false,
    holdBookingId: null,
    toast: null,
    reservedFlashId: null,
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState)
  const runtime = useMemo(() => createMockRuntime(), [])
  const adapters = useMemo(
    () => ({
      access: createMockAccessAdapter(runtime, seedPasses()),
      pms: createMockPmsAdapter(runtime, [{ ...SEED_STAY }]),
      pos: createMockPosAdapter(runtime),
      payments: createMockPaymentAdapter(runtime),
      occupancy: createMockOccupancyAdapter(runtime),
    }),
    [runtime],
  )

  const patch = useCallback((partial: Partial<AppState> | ((s: AppState) => AppState)) => {
    setState((prev) => (typeof partial === 'function' ? partial(prev) : { ...prev, ...partial }))
  }, [])

  const currentClubId = state.travelling
    ? state.trips.find((t) => t.status !== 'cancelled')?.destinationClubId ?? state.selectedClubId
    : state.member.homeClubId
  const currentClub = CLUBS.find((c) => c.id === (state.tab === 'book' || state.tab === 'passport' ? state.selectedClubId : currentClubId)) ?? CLUBS[0]
  const homeClub = CLUBS.find((c) => c.id === state.member.homeClubId) ?? CLUBS[0]
  const occupancyNow =
    state.occupancy.find((o) => o.clubId === currentClub.id) ?? state.occupancy[0]

  const value: StoreValue = {
    ...state,
    clubs: CLUBS,
    hotels: HOTELS,
    cafeMenu: CAFE_MENU,
    runtime,
    adapters,
    currentClub,
    homeClub,
    occupancyNow: {
      ...occupancyNow,
      membersInClub: state.demo.occupancyOverride
        ? state.demo.occupancyOverride === 'quiet'
          ? 18
          : state.demo.occupancyOverride === 'moderate'
            ? 31
            : 52
        : occupancyNow.membersInClub,
      level: state.demo.occupancyOverride ?? occupancyNow.level,
    },
    todayBookings: state.bookings.filter((b) => {
      if (b.status !== 'confirmed') return false
      const session = state.sessions.find((s) => s.id === b.sessionId)
      return session?.startsAt.startsWith(DEMO_TODAY)
    }),
    activeTrip: state.trips.find((t) => t.status === 'planned' || t.status === 'active'),
    policyCopy: cancellationPolicyCopy(currentClub.cancellationWindowMinutes),
    remainingForClub: (clubId) =>
      remainingVisits(state.member.tierCode, state.ledger, state.member.id, clubId, 2026),
    setTab: (tab) =>
      patch((s) => ({
        ...s,
        tab,
        overlay: null,
        selectedClubId:
          tab === 'passport'
            ? s.trips.find((t) => t.status !== 'cancelled')?.destinationClubId ?? s.selectedClubId
            : tab === 'book' && s.travelling
              ? s.trips.find((t) => t.status !== 'cancelled')?.destinationClubId ?? s.selectedClubId
              : tab === 'book'
                ? s.member.homeClubId
                : s.selectedClubId,
      })),
    clearToast: () => patch({ toast: null }),
    openOverlay: (overlay) => patch({ overlay }),
    closeOverlay: () => patch({ overlay: null, nfcMessage: null, nfcBusy: false }),
    setSelectedClub: (clubId) => patch({ selectedClubId: clubId }),
    setSelectedDay: (day) => patch({ selectedDay: day }),
    setBookFilter: (bookFilter) => patch({ bookFilter }),
    selectSession: (sessionId) => patch({ selectedSessionId: sessionId, overlay: 'session' }),
    selectHotel: (hotelId) => patch({ selectedHotelId: hotelId, overlay: 'hotel' }),
    tapUnlock: async (target = 'club_door') => {
      patch({ overlay: 'nfc', nfcBusy: true, nfcMessage: null })
      runtime.membershipStatus = state.member.status
      runtime.offline = state.demo.offline
      const pass = state.passes.find((p) => p.status === 'active') ?? state.passes[0]
      if (!membershipAllowsAccess(state.member.status) || !pass) {
        patch({
          nfcBusy: false,
          nfcMessage: 'Your key is resting. Concierge can help restore access.',
        })
        return
      }
      const result = await adapters.access.unlock(pass.id, target)
      patch({ nfcBusy: false, nfcMessage: result.message })
    },
    signWaiver: () =>
      patch((s) => ({
        ...s,
        member: { ...s.member, contrastWaiverSignedAt: DEMO_NOW_ISO },
        overlay: 'session',
      })),
    beginHold: async (sessionId) => {
      const session = state.sessions.find((s) => s.id === sessionId)
      if (!session) return { ok: false, message: 'This session is no longer listed.' }
      if (session.requiresWaiver && !state.member.contrastWaiverSignedAt) {
        patch({ overlay: 'waiver', selectedSessionId: sessionId })
        return { ok: false, message: 'A first-use health waiver is needed.' }
      }
      const club = CLUBS.find((c) => c.id === session.clubId)!
      const visit = canBookReciprocalVisit(
        state.member.tierCode,
        state.ledger,
        state.member.id,
        session.clubId,
        state.member.homeClubId,
        2026,
      )
      if (!visit.ok) return visit
      if (
        session.clubId !== state.member.homeClubId &&
        visitorCapReached(session.visitorCount ?? 0, club.visitorPeakCap, state.demo.visitorCap)
      ) {
        return { ok: false, message: 'This hour is at the visitor cap. Nearby times are open.' }
      }
      const held = state.bookings.filter((b) => b.sessionId === sessionId && b.status === 'held').length
      if (isSessionFull(session, held, state.demo.fullClass && session.kind === 'class')) {
        return { ok: false, message: 'full' }
      }
      const booking: Booking = {
        id: `hold-${Date.now()}`,
        memberId: state.member.id,
        sessionId,
        clubId: session.clubId,
        status: 'held',
        holdExpiresAt: holdExpiry(new Date(), HOLD_MS),
        isVisit: session.clubId !== state.member.homeClubId,
        tripId: state.trips.find((t) => t.destinationClubId === session.clubId)?.id ?? null,
        createdAt: new Date().toISOString(),
        cancelledAt: null,
      }
      patch((s) => ({ ...s, bookings: [...s.bookings, booking], holdBookingId: booking.id, overlay: 'session' }))
      return { ok: true }
    },
    confirmHold: async () => {
      const hold = state.bookings.find((b) => b.id === state.holdBookingId)
      if (!hold) return
      const session = state.sessions.find((s) => s.id === hold.sessionId)
      patch((s) => ({
        ...s,
        bookings: s.bookings.map((b) => (b.id === hold.id ? { ...b, status: 'confirmed', holdExpiresAt: null } : b)),
        sessions: s.sessions.map((sess) =>
          sess.id === hold.sessionId ? { ...sess, bookedCount: sess.bookedCount + 1 } : sess,
        ),
        ledger:
          hold.isVisit
            ? [
                ...s.ledger,
                {
                  id: `visit-${Date.now()}`,
                  memberId: s.member.id,
                  clubId: hold.clubId,
                  tripId: hold.tripId,
                  bookingId: hold.id,
                  visitDate: session?.startsAt.slice(0, 10) ?? DEMO_TODAY,
                  year: 2026,
                  delta: 1 as const,
                },
              ]
            : s.ledger,
        holdBookingId: null,
        reservedFlashId: hold.sessionId,
        overlay: null,
        toast: 'Reserved. It is on today’s list.',
      }))
    },
    joinWaitlist: (sessionId) => {
      const existing = state.bookings.filter((b) => b.sessionId === sessionId && b.status === 'waitlisted').length
      const booking: Booking = {
        id: `wait-${Date.now()}`,
        memberId: state.member.id,
        sessionId,
        clubId: state.sessions.find((s) => s.id === sessionId)?.clubId ?? state.selectedClubId,
        status: 'waitlisted',
        holdExpiresAt: null,
        isVisit: false,
        tripId: null,
        createdAt: new Date().toISOString(),
        cancelledAt: null,
        waitlistPosition: waitlistPosition(existing),
      }
      patch((s) => ({
        ...s,
        bookings: [...s.bookings, booking],
        overlay: null,
        toast: 'You are on the waitlist. We will write quietly if a place opens.',
      }))
    },
    requestCancel: (bookingId) => patch({ selectedBookingId: bookingId, overlay: 'cancelBooking' }),
    confirmCancel: () => {
      const booking = state.bookings.find((b) => b.id === state.selectedBookingId)
      if (!booking) return
      const session = state.sessions.find((s) => s.id === booking.sessionId)
      const club = CLUBS.find((c) => c.id === booking.clubId)
      const late = session && club ? isLateCancellation(session.startsAt, new Date(DEMO_NOW_ISO), club.cancellationWindowMinutes) : false
      patch((s) => ({
        ...s,
        bookings: s.bookings.map((b) =>
          b.id === booking.id
            ? { ...b, status: late ? 'late_cancelled' : 'cancelled', cancelledAt: new Date().toISOString() }
            : b,
        ),
        ledger:
          booking.isVisit && booking.status === 'confirmed'
            ? [
                ...s.ledger,
                {
                  id: `visit-rev-${Date.now()}`,
                  memberId: s.member.id,
                  clubId: booking.clubId,
                  tripId: booking.tripId,
                  bookingId: booking.id,
                  visitDate: session?.startsAt.slice(0, 10) ?? DEMO_TODAY,
                  year: 2026,
                  delta: -1 as const,
                },
              ]
            : s.ledger,
        overlay: null,
        toast: late ? 'Cancelled as a late cancellation, as the club policy described.' : 'The booking is released.',
      }))
    },
    addToCart: (itemId, modifierIds) =>
      patch((s) => ({ ...s, cart: [...s.cart, { itemId, quantity: 1, modifierIds }] })),
    placeCafeOrder: async (fulfilAt) => {
      const clubId = currentClub.id
      const total = state.cart.reduce((sum, line) => {
        const item = CAFE_MENU.find((m) => m.id === line.itemId)
        const mods = item?.modifiers.filter((m) => line.modifierIds.includes(m.id)).reduce((a, m) => a + m.price, 0) ?? 0
        return sum + ((item?.price ?? 0) + mods) * line.quantity
      }, 0)
      await adapters.payments.chargeMemberAccount(state.member.id, { amount: total, currency: 'EUR' }, 'cafe')
      const order = await adapters.pos.placeOrder({
        memberId: state.member.id,
        clubId,
        items: state.cart,
        fulfilment: 'pickup',
        fulfilAt,
      })
      patch({ lastOrder: { ...order, total }, cart: [], overlay: 'cafeStatus' })
    },
    createTrip: (clubId, startsOn, endsOn, locker, kit, kitSize) => {
      const trip: Trip = {
        id: `trip-${Date.now()}`,
        memberId: state.member.id,
        destinationClubId: clubId,
        startsOn,
        endsOn,
        source: 'manual',
        hotelStayId: null,
        status: 'planned',
        visitorLocker: locker,
        kitRequested: kit,
        kitSize,
      }
      patch((s) => ({
        ...s,
        trips: [...s.trips.filter((t) => t.status === 'cancelled'), trip],
        selectedClubId: clubId,
        overlay: null,
        travelling: true,
        toast: 'Your trip is with the concierge. Locker and kit will be confirmed shortly.',
      }))
    },
    cancelTrip: (tripId) => {
      patch((s) => ({
        ...s,
        trips: s.trips.map((t) =>
          t.id === tripId ? { ...t, status: 'cancelled', visitorLocker: false, kitRequested: false } : t,
        ),
        travelling: false,
        selectedClubId: s.member.homeClubId,
        toast: 'Trip cancelled. The visitor locker and kit request are released.',
      }))
    },
    updateTripRequests: (tripId, locker, kit, kitSize) =>
      patch((s) => ({
        ...s,
        trips: s.trips.map((t) => (t.id === tripId ? { ...t, visitorLocker: locker, kitRequested: kit, kitSize } : t)),
        member: { ...s.member, kitSize },
      })),
    bookHotel: async (propertyId, checkIn, checkOut, useFounding) => {
      const property = HOTELS.find((h) => h.id === propertyId)!
      const used = state.stays.reduce((sum, s) => sum + s.foundingNightsUsed, 0)
      const quote = quoteStay({
        tier: state.member.tierCode,
        baseRate: property.baseRate,
        checkIn,
        checkOut,
        useFoundingNights: useFounding,
        foundingNightsUsedThisYear: used,
      })
      await adapters.payments.chargeMemberAccount(
        state.member.id,
        { amount: quote.total, currency: property.currency },
        'stay',
      )
      const stay = await adapters.pms.createReservation({
        memberId: state.member.id,
        propertyId,
        checkIn,
        checkOut,
        guests: 1,
        rateCode: quote.rateCode,
      })
      const trip: Trip = {
        id: `trip-hotel-${Date.now()}`,
        memberId: state.member.id,
        destinationClubId: property.clubId,
        startsOn: checkIn,
        endsOn: checkOut,
        source: 'hotel_stay',
        hotelStayId: stay.id,
        status: 'planned',
        visitorLocker: true,
        kitRequested: true,
        kitSize: state.member.kitSize,
      }
      patch((s) => ({
        ...s,
        stays: [...s.stays, { ...stay, discountPct: quote.discountPct, foundingNightsUsed: quote.foundingNightsUsed }],
        trips: [...s.trips, trip],
        overlay: null,
        selectedClubId: property.clubId,
        toast: 'Stay reserved directly with SOLARA. A club trip was added for these dates.',
      }))
    },
    toggleSuiteKey: async () => {
      const stay = state.stays.find((s) => s.status === 'checked_in' || s.status === 'booked' || s.status === 'in_house')
      if (!stay) return
      runtime.suiteReady = state.demo.suiteReady
      const result = await adapters.pms.mobileCheckIn(stay.id)
      if (!result.suiteReady) {
        patch({
          toast: 'Housekeeping is finishing the suite. The key will wake when it is ready.',
          stays: state.stays.map((s) => (s.id === stay.id ? { ...s, mobileKeyActive: false, suiteReady: false } : s)),
        })
        return
      }
      patch({
        stays: state.stays.map((s) =>
          s.id === stay.id ? { ...s, status: 'checked_in', suiteReady: true, mobileKeyActive: !s.mobileKeyActive } : s,
        ),
      })
    },
    savePreferences: async (prefs) => {
      const stay = state.stays[0]
      if (stay) await adapters.pms.pushPreferences(stay.id, prefs)
      patch({ preferences: prefs, overlay: null, toast: 'Preferences saved for every SOLARA Hotel.' })
    },
    setTier: (tier) => patch((s) => ({ ...s, member: { ...s.member, tierCode: tier } })),
    setMembershipStatus: (status) =>
      patch((s) => ({
        ...s,
        member: { ...s.member, status },
        passes: s.passes.map((p) => ({ ...p, status: status === 'active' ? 'active' : 'suspended' })),
      })),
    setOccupancyOverride: (level) =>
      patch((s) => ({ ...s, demo: { ...s.demo, occupancyOverride: level } })),
    setOffline: (offline) => patch((s) => ({ ...s, demo: { ...s.demo, offline } })),
    setSuiteReady: (ready) =>
      patch((s) => ({
        ...s,
        demo: { ...s.demo, suiteReady: ready },
        stays: s.stays.map((stay) => ({ ...stay, suiteReady: ready, mobileKeyActive: ready ? stay.mobileKeyActive : false })),
      })),
    setVisitorCap: (on) => patch((s) => ({ ...s, demo: { ...s.demo, visitorCap: on } })),
    setFullClass: (on) => patch((s) => ({ ...s, demo: { ...s.demo, fullClass: on } })),
    setTravelling: (on) =>
      patch((s) => ({
        ...s,
        travelling: on,
        selectedClubId: on ? s.trips.find((t) => t.status !== 'cancelled')?.destinationClubId ?? s.selectedClubId : s.member.homeClubId,
      })),
    resetDemo: () => {
      runtime.membershipStatus = 'active'
      runtime.offline = false
      runtime.occupancyOverride = null
      runtime.suiteReady = true
      setState(initialState())
    },
    revokeLostPhone: async () => {
      for (const pass of state.passes) {
        await adapters.access.revoke(pass.id, 'lost')
      }
      patch((s) => ({
        ...s,
        passes: s.passes.map((p) => ({ ...p, status: 'revoked' })),
        overlay: 'lostPhone',
        toast: 'Keys revoked. Reissue them to this device when you are ready.',
      }))
    },
    reissuePhone: async () => {
      const passes = await adapters.access.reissue(state.member.id, 'device-demo-2')
      patch({ passes, overlay: null, toast: 'A new key is ready on this phone.' })
    },
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('Store missing')
  return ctx
}

export function foundingSummary(tier: TierCode, used: number, checkIn: string, checkOut: string) {
  return foundingNightsEligible({ tier, checkIn, checkOut, foundingNightsUsedThisYear: used })
}
