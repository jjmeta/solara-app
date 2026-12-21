import Foundation

enum TierCode: String, Codable, CaseIterable {
    case homePassport = "home_passport"
    case foundingGlobal = "founding_global"
}

enum MembershipStatus: String, Codable, CaseIterable {
    case active, frozen, lapsed
}

enum OccupancyLevel: String, Codable, CaseIterable {
    case quiet, moderate, busy
}

enum SessionKind: String, Codable, CaseIterable {
    case `class`, biohacking, thermal, massage, focusBooth = "focus_booth", padel
}

enum BookingStatus: String, Codable {
    case held, confirmed, waitlisted, cancelled, lateCancelled = "late_cancelled"
}

enum TripStatus: String, Codable {
    case planned, active, completed, cancelled
}

enum StayStatus: String, Codable {
    case booked, checkedIn = "checked_in", inHouse = "in_house", checkedOut = "checked_out", cancelled
}

enum RateCode: String, Codable {
    case member, foundingNight = "founding_night"
}

enum PassScope: String, Codable {
    case clubDoor = "club_door", locker, focusBooth = "focus_booth", suite
}

enum PassStatus: String, Codable {
    case active, suspended, revoked
}

enum KitSize: String, Codable, CaseIterable {
    case xs = "XS", s = "S", m = "M", l = "L", xl = "XL"
}

struct Club: Identifiable, Hashable {
    let id: String
    let slug: String
    let name: String
    let city: String
    let shortCity: String
    let timezone: String
    let heroImage: String
    let visitorPeakCap: Int
    let cancellationWindowMinutes: Int
}

struct HotelProperty: Identifiable, Hashable {
    let id: String
    let slug: String
    let name: String
    let shortName: String
    let clubId: String
    let heroImage: String
    let baseRate: Double
    let currency: String
}

struct MembershipTier: Hashable {
    let code: TierCode
    let name: String
    let reciprocalVisitsPerClubPerYear: Int?
    let hotelDiscountPct: Int
    let foundingNightsPerYear: Int
}

struct Member: Hashable {
    var id: String
    var fullName: String
    var firstName: String
    var homeClubId: String
    var tierCode: TierCode
    var status: MembershipStatus
    var kitSize: KitSize
    var lockerLabel: String
    var suiteLabel: String
    var dietaryNotes: String
    var contrastWaiverSignedAt: Date?
}

struct MemberPreferences: Hashable {
    var circadianLighting: String
    var pillow: String
    var firstMorningMassageTime: String
    var cafeBreakfastTime: String
}

struct ClubSession: Identifiable, Hashable {
    let id: String
    let clubId: String
    let kind: SessionKind
    let title: String
    let subtitle: String
    let startsAt: Date
    let endsAt: Date
    let capacity: Int
    var bookedCount: Int
    let creditCost: Int
    let image: String
    let requiresWaiver: Bool
    let room: String
    var visitorCount: Int
}

struct Booking: Identifiable, Hashable {
    let id: String
    let memberId: String
    let sessionId: String
    let clubId: String
    var status: BookingStatus
    var holdExpiresAt: Date?
    let isVisit: Bool
    let tripId: String?
    let createdAt: Date
    var cancelledAt: Date?
    var waitlistPosition: Int?
}

struct Trip: Identifiable, Hashable {
    let id: String
    let memberId: String
    let destinationClubId: String
    var startsOn: String
    var endsOn: String
    var source: String
    var hotelStayId: String?
    var status: TripStatus
    var visitorLocker: Bool
    var kitRequested: Bool
    var kitSize: KitSize
}

struct HotelStay: Identifiable, Hashable {
    let id: String
    let memberId: String
    let propertyId: String
    var checkIn: String
    var checkOut: String
    var suiteNumber: String
    var rateCode: RateCode
    var baseRate: Double
    var discountPct: Int
    var foundingNightsUsed: Int
    var status: StayStatus
    var suiteReady: Bool
    var mobileKeyActive: Bool
}

struct CafeMenuItem: Identifiable, Hashable {
    let id: String
    let clubId: String
    let category: String
    let name: String
    let description: String
    let price: Double
    let modifiers: [CafeModifier]
}

struct CafeModifier: Identifiable, Hashable {
    let id: String
    let name: String
    let price: Double
}

struct CafeCartLine: Hashable {
    let itemId: String
    var quantity: Int
    var modifierIds: [String]
}

struct AccessPass: Identifiable, Hashable {
    var id: String
    let memberId: String
    let scope: PassScope
    var status: PassStatus
    var deviceId: String
}

struct OccupancyReading: Hashable {
    let clubId: String
    var countedAt: Date
    var membersInClub: Int
    var level: OccupancyLevel
}

struct VisitLedgerEntry: Identifiable, Hashable {
    let id: String
    let memberId: String
    let clubId: String
    let bookingId: String
    let year: Int
    let delta: Int
}

struct UnlockResult: Hashable {
    let ok: Bool
    let message: String
    let offline: Bool
}

struct Money: Hashable {
    let amount: Double
    let currency: String
}

struct PaymentResult: Hashable {
    let ok: Bool
    let paymentId: String
}

enum DemoCalendar {
    static let week = ["2026-05-11", "2026-05-12", "2026-05-13", "2026-05-14", "2026-05-15"]
    static let today = "2026-05-13"
}
