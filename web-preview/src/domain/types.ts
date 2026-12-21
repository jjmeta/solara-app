export type TierCode = 'home_passport' | 'founding_global'
export type MembershipStatus = 'active' | 'frozen' | 'lapsed'
export type OccupancyLevel = 'quiet' | 'moderate' | 'busy'
export type SessionKind = 'class' | 'biohacking' | 'thermal' | 'massage' | 'focus_booth' | 'padel'
export type BookingStatus = 'held' | 'confirmed' | 'waitlisted' | 'cancelled' | 'late_cancelled'
export type TripStatus = 'planned' | 'active' | 'completed' | 'cancelled'
export type TripSource = 'manual' | 'hotel_stay'
export type StayStatus = 'booked' | 'checked_in' | 'in_house' | 'checked_out' | 'cancelled'
export type RateCode = 'member' | 'founding_night'
export type PassScope = 'club_door' | 'locker' | 'focus_booth' | 'suite'
export type PassStatus = 'active' | 'suspended' | 'revoked'
export type UnlockTarget = PassScope
export type KitSize = 'XS' | 'S' | 'M' | 'L' | 'XL'

export interface Club {
  id: string
  slug: string
  name: string
  city: string
  shortCity: string
  country: string
  timezone: string
  heroImage: string
  visitorPeakCap: number
  cancellationWindowMinutes: number
}

export interface HotelProperty {
  id: string
  slug: string
  name: string
  shortName: string
  city: string
  country: string
  timezone: string
  clubId: string
  heroImage: string
  baseRate: number
  currency: string
}

export interface MembershipTier {
  code: TierCode
  name: string
  reciprocalVisitsPerClubPerYear: number | null
  hotelDiscountPct: number
  foundingNightsPerYear: number
}

export interface Member {
  id: string
  fullName: string
  firstName: string
  email: string
  homeClubId: string
  tierCode: TierCode
  status: MembershipStatus
  kitSize: KitSize
  lockerLabel: string
  suiteLabel: string
  dietaryNotes: string
  contrastWaiverSignedAt: string | null
}

export interface MemberPreferences {
  circadianLighting: string
  pillow: string
  firstMorningMassageTime: string
  cafeBreakfastTime: string
}

export interface ClubSession {
  id: string
  clubId: string
  kind: SessionKind
  title: string
  subtitle: string
  startsAt: string
  endsAt: string
  capacity: number
  bookedCount: number
  creditCost: number
  image: string
  requiresWaiver: boolean
  room: string
  visitorCount?: number
}

export interface Booking {
  id: string
  memberId: string
  sessionId: string
  clubId: string
  status: BookingStatus
  holdExpiresAt: string | null
  isVisit: boolean
  tripId: string | null
  createdAt: string
  cancelledAt: string | null
  waitlistPosition?: number
}

export interface Trip {
  id: string
  memberId: string
  destinationClubId: string
  startsOn: string
  endsOn: string
  source: TripSource
  hotelStayId: string | null
  status: TripStatus
  visitorLocker: boolean
  kitRequested: boolean
  kitSize: KitSize
}

export interface HotelStay {
  id: string
  memberId: string
  propertyId: string
  checkIn: string
  checkOut: string
  suiteNumber: string
  rateCode: RateCode
  baseRate: number
  discountPct: number
  foundingNightsUsed: number
  status: StayStatus
  suiteReady: boolean
  mobileKeyActive: boolean
}

export interface CafeMenuItem {
  id: string
  clubId: string
  category: string
  name: string
  description: string
  price: number
  currency: string
  modifiers: { id: string; name: string; price: number }[]
  dietaryTags: string[]
}

export interface CafeCartLine {
  itemId: string
  quantity: number
  modifierIds: string[]
}

export interface CafeOrder {
  id: string
  memberId: string
  clubId: string
  items: CafeCartLine[]
  fulfilment: 'pickup' | 'cabana'
  fulfilAt: string
  total: number
  currency: string
  status: 'placed' | 'preparing' | 'ready'
}

export interface AccessPass {
  id: string
  memberId: string
  scope: PassScope
  clubId: string | null
  hotelStayId: string | null
  lockerLabel: string | null
  validFrom: string
  validTo: string
  status: PassStatus
  deviceId: string
}

export interface OccupancyReading {
  clubId: string
  countedAt: string
  membersInClub: number
  level: OccupancyLevel
}

export interface VisitLedgerEntry {
  id: string
  memberId: string
  clubId: string
  tripId: string | null
  bookingId: string
  visitDate: string
  year: number
  delta: 1 | -1
}

export interface DemoFlags {
  occupancyOverride: OccupancyLevel | null
  offline: boolean
  suiteReady: boolean
  visitorCap: boolean
  fullClass: boolean
}

export interface Money {
  amount: number
  currency: string
}

export interface UnlockResult {
  ok: boolean
  target: UnlockTarget
  message: string
  offline: boolean
}

export interface PaymentResult {
  ok: boolean
  paymentId: string
  amount: Money
}

export interface DateRange {
  start: string
  end: string
}

export interface RoomOffer {
  id: string
  propertyId: string
  name: string
  nightlyRate: number
  currency: string
}

export interface Rate {
  propertyId: string
  date: string
  nightlyRate: number
  shoulderOrOffPeak: boolean
}

export interface ReservationInput {
  memberId: string
  propertyId: string
  checkIn: string
  checkOut: string
  guests: number
  rateCode: RateCode
}

export interface CafeOrderInput {
  memberId: string
  clubId: string
  items: CafeCartLine[]
  fulfilment: 'pickup' | 'cabana'
  fulfilAt: string
}
