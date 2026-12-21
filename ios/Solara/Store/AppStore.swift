import Foundation
import Observation

enum AppTab: String, CaseIterable {
    case home, book, passport, hotels
}

enum AppSheet: Identifiable {
    case nfc, session, waiver, cafe, trip, hotel, preferences, profile, demo, concierge, lostPhone, cancel
    var id: String { String(describing: self) }
}

@Observable
final class AppStore {
    var member = Seed.member
    var preferences = Seed.preferences
    var sessions = Seed.sessions()
    var bookings = Seed.bookings
    var trips = [Seed.trip]
    var stays = [Seed.stay]
    var passes = Seed.passes
    var ledger = Seed.ledger
    var cart: [CafeCartLine] = []
    var selectedClubId = "club-dubai"
    var selectedDay = DemoCalendar.today
    var tab: AppTab = .home
    var sheet: AppSheet?
    var selectedSessionId: String?
    var selectedHotelId: String?
    var selectedBookingId: String?
    var travelling = false
    var occupancyOverride: OccupancyLevel?
    var offline = false
    var suiteReady = true
    var visitorCap = false
    var fullClass = false
    var nfcMessage: String?
    var toast: String?
    var holdBookingId: String?

    let runtime: MockRuntime
    let access: MockAccessKeyAdapter
    let pms: MockPMSAdapter
    let pos = MockPOSAdapter()
    let payments = MockPaymentAdapter()

    init() {
        let runtime = MockRuntime()
        self.runtime = runtime
        self.access = MockAccessKeyAdapter(runtime: runtime, passes: Seed.passes)
        self.pms = MockPMSAdapter(runtime: runtime)
    }

    var homeClub: Club { Seed.clubs.first { $0.id == member.homeClubId } ?? Seed.clubs[0] }
    var selectedClub: Club { Seed.clubs.first { $0.id == selectedClubId } ?? homeClub }
    var activeTrip: Trip? { trips.first { $0.status == .planned || $0.status == .active } }

    var occupancy: OccupancyReading {
        let level = occupancyOverride ?? .quiet
        let members = occupancyOverride == .moderate ? 31 : occupancyOverride == .busy ? 52 : 18
        return OccupancyReading(clubId: homeClub.id, countedAt: Date(), membersInClub: members, level: level)
    }

    var todayBookings: [Booking] {
        bookings.filter { booking in
            guard booking.status == .confirmed, let session = sessions.first(where: { $0.id == booking.sessionId }) else { return false }
            return isoDay(session.startsAt) == DemoCalendar.today
        }
    }

    func isoDay(_ date: Date) -> String {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.timeZone = TimeZone(secondsFromGMT: 0)
        f.dateFormat = "yyyy-MM-dd"
        return f.string(from: date)
    }

    func tapUnlock(target: PassScope = .clubDoor) async {
        sheet = .nfc
        runtime.membershipStatus = member.status
        runtime.offline = offline
        guard MembershipRules.allowsAccess(member.status), let pass = passes.first(where: { $0.status == .active }) else {
            nfcMessage = "Your key is resting. Concierge can help restore access."
            return
        }
        let result = await access.unlock(passId: pass.id, target: target)
        nfcMessage = result.message
    }

    func beginHold(sessionId: String) -> String? {
        guard let session = sessions.first(where: { $0.id == sessionId }) else { return "Missing session" }
        if session.requiresWaiver && member.contrastWaiverSignedAt == nil {
            sheet = .waiver
            return "waiver"
        }
        if !MembershipRules.canBookReciprocalVisit(tier: member.tierCode, ledger: ledger, memberId: member.id, clubId: session.clubId, homeClubId: member.homeClubId, year: 2026) {
            return "Your reciprocal visits for this club are complete for the year."
        }
        if session.clubId != member.homeClubId && (visitorCap || session.visitorCount >= (Seed.clubs.first { $0.id == session.clubId }?.visitorPeakCap ?? 6)) {
            return "This hour is at the visitor cap. Nearby times are open."
        }
        if BookingRules.isFull(session, forceFull: fullClass && session.kind == .class) {
            return "full"
        }
        let booking = Booking(id: "hold-\(UUID().uuidString)", memberId: member.id, sessionId: sessionId, clubId: session.clubId, status: .held, holdExpiresAt: Date().addingTimeInterval(BookingRules.holdSeconds), isVisit: session.clubId != member.homeClubId, tripId: activeTrip?.id, createdAt: Date(), cancelledAt: nil, waitlistPosition: nil)
        bookings.append(booking)
        holdBookingId = booking.id
        return nil
    }

    func confirmHold() {
        guard let holdId = holdBookingId, let index = bookings.firstIndex(where: { $0.id == holdId }) else { return }
        bookings[index].status = .confirmed
        bookings[index].holdExpiresAt = nil
        if let sIndex = sessions.firstIndex(where: { $0.id == bookings[index].sessionId }) {
            sessions[sIndex].bookedCount += 1
        }
        if bookings[index].isVisit {
            ledger.append(VisitLedgerEntry(id: UUID().uuidString, memberId: member.id, clubId: bookings[index].clubId, bookingId: holdId, year: 2026, delta: 1))
        }
        holdBookingId = nil
        sheet = nil
        toast = "Reserved. It is on today’s list."
    }

    func joinWaitlist(sessionId: String) {
        let position = bookings.filter { $0.sessionId == sessionId && $0.status == .waitlisted }.count + 1
        bookings.append(Booking(id: "wait-\(UUID().uuidString)", memberId: member.id, sessionId: sessionId, clubId: selectedClubId, status: .waitlisted, holdExpiresAt: nil, isVisit: false, tripId: nil, createdAt: Date(), cancelledAt: nil, waitlistPosition: position))
        sheet = nil
        toast = "You are on the waitlist. We will write quietly if a place opens."
    }

    func confirmCancel() {
        guard let id = selectedBookingId, let index = bookings.firstIndex(where: { $0.id == id }) else { return }
        bookings[index].status = .cancelled
        bookings[index].cancelledAt = Date()
        sheet = nil
        toast = "The booking is released."
    }

    func cancelTrip(_ id: String) {
        if let index = trips.firstIndex(where: { $0.id == id }) {
            trips[index].status = .cancelled
            trips[index].visitorLocker = false
            trips[index].kitRequested = false
        }
        travelling = false
        toast = "Trip cancelled. The visitor locker and kit request are released."
    }

    func createTrip(clubId: String, startsOn: String, endsOn: String) {
        trips.append(Trip(id: UUID().uuidString, memberId: member.id, destinationClubId: clubId, startsOn: startsOn, endsOn: endsOn, source: "manual", hotelStayId: nil, status: .planned, visitorLocker: true, kitRequested: true, kitSize: member.kitSize))
        selectedClubId = clubId
        travelling = true
        sheet = nil
    }

    func bookHotel(propertyId: String, checkIn: String, checkOut: String, founding: Bool) async {
        guard let property = Seed.hotels.first(where: { $0.id == propertyId }) else { return }
        let used = stays.reduce(0) { $0 + $1.foundingNightsUsed }
        let eligible = HotelRules.foundingNightsEligible(tier: member.tierCode, checkIn: checkIn, checkOut: checkOut, used: used)
        let rate: RateCode = founding && eligible.eligible ? .foundingNight : .member
        _ = await payments.chargeMemberAccount(memberId: member.id, amount: Money(amount: property.baseRate, currency: "EUR"), ref: "stay")
        var stay = await pms.createReservation(memberId: member.id, propertyId: propertyId, checkIn: checkIn, checkOut: checkOut, rateCode: rate)
        stay.discountPct = MembershipRules.hotelDiscountPct(member.tierCode)
        stays.append(stay)
        trips.append(Trip(id: UUID().uuidString, memberId: member.id, destinationClubId: property.clubId, startsOn: checkIn, endsOn: checkOut, source: "hotel_stay", hotelStayId: stay.id, status: .planned, visitorLocker: true, kitRequested: true, kitSize: member.kitSize))
        sheet = nil
        toast = "Stay reserved directly with SOLARA. A club trip was added for these dates."
    }

    func reset() {
        member = Seed.member
        preferences = Seed.preferences
        sessions = Seed.sessions()
        bookings = Seed.bookings
        trips = [Seed.trip]
        stays = [Seed.stay]
        passes = Seed.passes
        ledger = Seed.ledger
        cart = []
        selectedClubId = "club-dubai"
        selectedDay = DemoCalendar.today
        travelling = false
        occupancyOverride = nil
        offline = false
        suiteReady = true
        visitorCap = false
        fullClass = false
        sheet = nil
        toast = nil
    }
}
