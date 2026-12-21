import type {
  AccessPass,
  Booking,
  CafeMenuItem,
  Club,
  ClubSession,
  HotelProperty,
  HotelStay,
  Member,
  MemberPreferences,
  OccupancyReading,
  Trip,
  VisitLedgerEntry,
} from '../domain/types'
import { DEMO_NOW_ISO, DEMO_WEEK } from '../domain/time'

export const CLUBS: Club[] = [
  {
    id: 'club-dubai',
    slug: 'dubai',
    name: 'SOLARA Dubai',
    city: 'Dubai',
    shortCity: 'Dubai',
    country: 'United Arab Emirates',
    timezone: 'Asia/Dubai',
    heroImage: '/images/club-dubai.jpg',
    visitorPeakCap: 8,
    cancellationWindowMinutes: 120,
  },
  {
    id: 'club-lisbon',
    slug: 'lisbon',
    name: 'Lisbon Príncipe Real',
    city: 'Lisbon',
    shortCity: 'Lisbon',
    country: 'Portugal',
    timezone: 'Europe/Lisbon',
    heroImage: '/images/club-lisbon.jpg',
    visitorPeakCap: 6,
    cancellationWindowMinutes: 120,
  },
  {
    id: 'club-milan',
    slug: 'milan',
    name: 'Milan Brera',
    city: 'Milan',
    shortCity: 'Milan',
    country: 'Italy',
    timezone: 'Europe/Rome',
    heroImage: '/images/club-milan.jpg',
    visitorPeakCap: 6,
    cancellationWindowMinutes: 120,
  },
  {
    id: 'club-capetown',
    slug: 'cape-town',
    name: 'Cape Town Atlantic Seaboard',
    city: 'Cape Town',
    shortCity: 'Cape Town',
    country: 'South Africa',
    timezone: 'Africa/Johannesburg',
    heroImage: '/images/club-capetown.jpg',
    visitorPeakCap: 6,
    cancellationWindowMinutes: 180,
  },
  {
    id: 'club-bali',
    slug: 'bali',
    name: 'Bali Canggu / Pererenan',
    city: 'Bali',
    shortCity: 'Bali',
    country: 'Indonesia',
    timezone: 'Asia/Makassar',
    heroImage: '/images/club-bali.jpg',
    visitorPeakCap: 6,
    cancellationWindowMinutes: 120,
  },
]

export const HOTELS: HotelProperty[] = [
  {
    id: 'hotel-winelands',
    slug: 'cape-winelands',
    name: 'SOLARA Cape Winelands',
    shortName: 'Cape Winelands',
    city: 'Stellenbosch',
    country: 'South Africa',
    timezone: 'Africa/Johannesburg',
    clubId: 'club-capetown',
    heroImage: '/images/hotel-winelands.jpg',
    baseRate: 620,
    currency: 'EUR',
  },
  {
    id: 'hotel-comporta',
    slug: 'comporta',
    name: 'SOLARA Comporta',
    shortName: 'Comporta',
    city: 'Comporta',
    country: 'Portugal',
    timezone: 'Europe/Lisbon',
    clubId: 'club-lisbon',
    heroImage: '/images/hotel-comporta.jpg',
    baseRate: 540,
    currency: 'EUR',
  },
]

export const DEMO_MEMBER: Member = {
  id: 'member-jeremy',
  fullName: 'Jeremy Moran',
  firstName: 'Jeremy',
  email: 'jeremy@solara.club',
  homeClubId: 'club-dubai',
  tierCode: 'home_passport',
  status: 'active',
  kitSize: 'L',
  lockerLabel: 'Locker #14',
  suiteLabel: 'Suite 08',
  dietaryNotes: 'No shellfish',
  contrastWaiverSignedAt: null,
}

export const DEFAULT_PREFERENCES: MemberPreferences = {
  circadianLighting: 'Warm',
  pillow: 'Firm',
  firstMorningMassageTime: '07:30',
  cafeBreakfastTime: '08:30',
}

const SESSION_TEMPLATES: Array<Omit<ClubSession, 'id' | 'clubId' | 'startsAt' | 'endsAt'>> = [
  {
    kind: 'class',
    title: 'Sunlit Reformer Pilates',
    subtitle: '08:30',
    capacity: 8,
    bookedCount: 5,
    creditCost: 1,
    image: '/images/session-pilates.jpg',
    requiresWaiver: false,
    room: 'Reformer Studio',
  },
  {
    kind: 'thermal',
    title: 'Contrast Therapy Circuit',
    subtitle: 'Sauna + 4°C Plunge',
    capacity: 6,
    bookedCount: 3,
    creditCost: 1,
    image: '/images/session-contrast.jpg',
    requiresWaiver: true,
    room: 'Thermal Sanctuary',
  },
  {
    kind: 'massage',
    title: 'Deep Tissue Sports Massage',
    subtitle: '60 min',
    capacity: 1,
    bookedCount: 0,
    creditCost: 2,
    image: '/images/session-massage.jpg',
    requiresWaiver: false,
    room: 'Treatment Suite',
  },
  {
    kind: 'focus_booth',
    title: 'Focus Pavilion',
    subtitle: 'Soundproof Booth #2',
    capacity: 1,
    bookedCount: 0,
    creditCost: 0,
    image: '/images/session-booth.jpg',
    requiresWaiver: false,
    room: 'Focus Pavilion',
  },
  {
    kind: 'padel',
    title: 'Architectural Padel Court',
    subtitle: '90 min · Court 1',
    capacity: 4,
    bookedCount: 2,
    creditCost: 1,
    image: '/images/session-padel.jpg',
    requiresWaiver: false,
    room: 'Padel Court 1',
  },
]

function sessionTimes(kind: ClubSession['kind'], day: string): { start: string; end: string; subtitle?: string } {
  if (kind === 'class') return { start: `${day}T04:30:00.000Z`, end: `${day}T05:20:00.000Z` } // 08:30 Dubai
  if (kind === 'thermal') return { start: `${day}T13:00:00.000Z`, end: `${day}T13:45:00.000Z` } // 17:00 Dubai
  if (kind === 'massage') return { start: `${day}T07:00:00.000Z`, end: `${day}T08:00:00.000Z` }
  if (kind === 'focus_booth') return { start: `${day}T10:00:00.000Z`, end: `${day}T11:00:00.000Z` }
  return { start: `${day}T12:00:00.000Z`, end: `${day}T13:30:00.000Z` }
}

export function buildSessions(): ClubSession[] {
  const sessions: ClubSession[] = []
  for (const club of CLUBS) {
    for (const day of DEMO_WEEK) {
      for (const template of SESSION_TEMPLATES) {
        const times = sessionTimes(template.kind, day)
        const fridayFull = day === '2026-05-15' && template.kind === 'class'
        sessions.push({
          ...template,
          id: `${club.id}-${day}-${template.kind}`,
          clubId: club.id,
          startsAt: times.start,
          endsAt: times.end,
          bookedCount: fridayFull ? template.capacity : template.bookedCount,
          visitorCount: club.id === 'club-lisbon' && template.kind === 'focus_booth' ? 6 : 2,
        })
      }
    }
  }
  return sessions
}

export const SEED_TRIP: Trip = {
  id: 'trip-lisbon',
  memberId: DEMO_MEMBER.id,
  destinationClubId: 'club-lisbon',
  startsOn: '2026-05-12',
  endsOn: '2026-05-18',
  source: 'manual',
  hotelStayId: null,
  status: 'planned',
  visitorLocker: true,
  kitRequested: true,
  kitSize: 'L',
}

export const SEED_STAY: HotelStay = {
  id: 'stay-comporta',
  memberId: DEMO_MEMBER.id,
  propertyId: 'hotel-comporta',
  checkIn: '2026-05-12',
  checkOut: '2026-05-16',
  suiteNumber: '08',
  rateCode: 'member',
  baseRate: 540,
  discountPct: 15,
  foundingNightsUsed: 0,
  status: 'checked_in',
  suiteReady: true,
  mobileKeyActive: true,
}

export const SEED_BOOKINGS: Booking[] = [
  {
    id: 'booking-pilates-today',
    memberId: DEMO_MEMBER.id,
    sessionId: 'club-dubai-2026-05-13-class',
    clubId: 'club-dubai',
    status: 'confirmed',
    holdExpiresAt: null,
    isVisit: false,
    tripId: null,
    createdAt: DEMO_NOW_ISO,
    cancelledAt: null,
  },
  {
    id: 'booking-contrast-today',
    memberId: DEMO_MEMBER.id,
    sessionId: 'club-dubai-2026-05-13-thermal',
    clubId: 'club-dubai',
    status: 'confirmed',
    holdExpiresAt: null,
    isVisit: false,
    tripId: null,
    createdAt: DEMO_NOW_ISO,
    cancelledAt: null,
  },
]

export const SEED_PASSES: AccessPass[] = [
  {
    id: 'pass-dubai-door',
    memberId: DEMO_MEMBER.id,
    scope: 'club_door',
    clubId: 'club-dubai',
    hotelStayId: null,
    lockerLabel: 'Locker #14',
    validFrom: '2026-01-01T00:00:00.000Z',
    validTo: '2026-12-31T23:59:59.000Z',
    status: 'active',
    deviceId: 'device-demo',
  },
  {
    id: 'pass-suite',
    memberId: DEMO_MEMBER.id,
    scope: 'suite',
    clubId: null,
    hotelStayId: 'stay-comporta',
    lockerLabel: null,
    validFrom: '2026-05-12T14:00:00.000Z',
    validTo: '2026-05-16T11:00:00.000Z',
    status: 'active',
    deviceId: 'device-demo',
  },
]

export const SEED_OCCUPANCY: OccupancyReading[] = CLUBS.map((club) => ({
  clubId: club.id,
  countedAt: DEMO_NOW_ISO,
  membersInClub: club.id === 'club-dubai' ? 18 : 12,
  level: 'quiet' as const,
}))

export const SEED_LEDGER: VisitLedgerEntry[] = [
  {
    id: 'visit-1',
    memberId: DEMO_MEMBER.id,
    clubId: 'club-lisbon',
    tripId: 'trip-lisbon',
    bookingId: 'seed-visit',
    visitDate: '2026-03-04',
    year: 2026,
    delta: 1,
  },
]

export const CAFE_MENU: CafeMenuItem[] = CLUBS.flatMap((club) => [
  {
    id: `${club.id}-espresso`,
    clubId: club.id,
    category: 'Coffee',
    name: 'Limestone Espresso',
    description: 'Single origin, served short.',
    price: 6,
    currency: 'EUR',
    modifiers: [
      { id: 'oat', name: 'Oat milk', price: 1 },
      { id: 'extra', name: 'Extra shot', price: 1.5 },
    ],
    dietaryTags: ['vegan-option'],
  },
  {
    id: `${club.id}-matcha`,
    clubId: club.id,
    category: 'Coffee',
    name: 'Ceremonial Matcha',
    description: 'Stone-ground, warm or iced.',
    price: 8,
    currency: 'EUR',
    modifiers: [{ id: 'iced', name: 'Iced', price: 0 }],
    dietaryTags: ['vegan'],
  },
  {
    id: `${club.id}-bowl`,
    clubId: club.id,
    category: 'Kitchen',
    name: 'Harvest Grain Bowl',
    description: 'Freekeh, citrus, herbs, olive oil.',
    price: 18,
    currency: 'EUR',
    modifiers: [{ id: 'chicken', name: 'Add chicken', price: 6 }],
    dietaryTags: ['vegetarian'],
  },
  {
    id: `${club.id}-cake`,
    clubId: club.id,
    category: 'Kitchen',
    name: 'Olive Oil Cake',
    description: 'Citrus glaze, afternoon slice.',
    price: 9,
    currency: 'EUR',
    modifiers: [],
    dietaryTags: ['vegetarian'],
  },
])
