import XCTest
@testable import Solara

final class DomainRulesTests: XCTestCase {
    func testTierAllowances() {
        XCTAssertEqual(MembershipRules.remainingVisits(tier: .homePassport, ledger: [], memberId: "m", clubId: "club-lisbon", year: 2026), 14)
        XCTAssertNil(MembershipRules.remainingVisits(tier: .foundingGlobal, ledger: [], memberId: "m", clubId: "club-lisbon", year: 2026))
        XCTAssertEqual(MembershipRules.hotelDiscountPct(.foundingGlobal), 20)
    }

    func testFoundingNightsPeakFallback() {
        let peak = HotelRules.foundingNightsEligible(tier: .foundingGlobal, checkIn: "2026-08-10", checkOut: "2026-08-12", used: 0)
        XCTAssertFalse(peak.eligible)
        let shoulder = HotelRules.foundingNightsEligible(tier: .foundingGlobal, checkIn: "2026-05-20", checkOut: "2026-05-22", used: 0)
        XCTAssertTrue(shoulder.eligible)
    }

    func testLateCancellationWindow() {
        let start = Date(timeIntervalSince1970: 1_778_650_000)
        XCTAssertTrue(BookingRules.isLateCancellation(sessionStart: start, now: start.addingTimeInterval(-30 * 60), windowMinutes: 120))
        XCTAssertFalse(BookingRules.isLateCancellation(sessionStart: start, now: start.addingTimeInterval(-5 * 60 * 60), windowMinutes: 120))
    }

    func testOccupancyThresholds() {
        XCTAssertEqual(OccupancyRules.level(members: 18), .quiet)
        XCTAssertEqual(OccupancyRules.level(members: 31), .moderate)
        XCTAssertEqual(OccupancyRules.level(members: 52), .busy)
    }
}
