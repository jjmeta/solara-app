import Foundation

enum MembershipRules {
    static let tiers: [TierCode: MembershipTier] = [
        .homePassport: MembershipTier(code: .homePassport, name: "SOLARA Home + Global Passport", reciprocalVisitsPerClubPerYear: 14, hotelDiscountPct: 15, foundingNightsPerYear: 0),
        .foundingGlobal: MembershipTier(code: .foundingGlobal, name: "SOLARA Founding Global", reciprocalVisitsPerClubPerYear: nil, hotelDiscountPct: 20, foundingNightsPerYear: 2),
    ]

    static func hotelDiscountPct(_ tier: TierCode) -> Int {
        tiers[tier]?.hotelDiscountPct ?? 15
    }

    static func visitsUsed(ledger: [VisitLedgerEntry], memberId: String, clubId: String, year: Int) -> Int {
        ledger.filter { $0.memberId == memberId && $0.clubId == clubId && $0.year == year }.reduce(0) { $0 + $1.delta }
    }

    static func remainingVisits(tier: TierCode, ledger: [VisitLedgerEntry], memberId: String, clubId: String, year: Int) -> Int? {
        guard let allowance = tiers[tier]?.reciprocalVisitsPerClubPerYear else { return nil }
        return max(0, allowance - visitsUsed(ledger: ledger, memberId: memberId, clubId: clubId, year: year))
    }

    static func canBookReciprocalVisit(tier: TierCode, ledger: [VisitLedgerEntry], memberId: String, clubId: String, homeClubId: String, year: Int) -> Bool {
        if clubId == homeClubId { return true }
        guard let remaining = remainingVisits(tier: tier, ledger: ledger, memberId: memberId, clubId: clubId, year: year) else { return true }
        return remaining > 0
    }

    static func allowsAccess(_ status: MembershipStatus) -> Bool {
        status == .active
    }
}

enum BookingRules {
    static let holdSeconds: TimeInterval = 45

    static func isFull(_ session: ClubSession, extraHeld: Int = 0, forceFull: Bool = false) -> Bool {
        forceFull || session.bookedCount + extraHeld >= session.capacity
    }

    static func isLateCancellation(sessionStart: Date, now: Date, windowMinutes: Int) -> Bool {
        sessionStart.timeIntervalSince(now) <= Double(windowMinutes * 60)
    }

    static func policyCopy(windowMinutes: Int) -> String {
        "Cancellations within \(windowMinutes / 60) hours of the session are late cancellations. The credit is released only when notice is given earlier."
    }
}

enum HotelRules {
    static let shoulderMonths: Set<Int> = [5, 6, 9, 10, 11]

    static func isShoulderOrOffPeak(_ isoDate: String) -> Bool {
        let month = Int(isoDate.dropFirst(5).prefix(2)) ?? 0
        return shoulderMonths.contains(month)
    }

    static func nights(checkIn: String, checkOut: String) -> Int {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.dateFormat = "yyyy-MM-dd"
        formatter.timeZone = TimeZone(secondsFromGMT: 0)
        guard let start = formatter.date(from: checkIn), let end = formatter.date(from: checkOut) else { return 0 }
        return max(0, Calendar(identifier: .gregorian).dateComponents([.day], from: start, to: end).day ?? 0)
    }

    static func foundingNightsEligible(tier: TierCode, checkIn: String, checkOut: String, used: Int) -> (eligible: Bool, nights: Int, reason: String?) {
        let allowance = MembershipRules.tiers[tier]?.foundingNightsPerYear ?? 0
        if allowance <= 0 { return (false, 0, "Founding nights are reserved for Founding Global members.") }
        let remaining = max(0, allowance - used)
        if remaining <= 0 { return (false, 0, "This year’s founding nights have already been used.") }
        if !isShoulderOrOffPeak(checkIn) { return (false, 0, "Founding nights apply only on shoulder or off-peak dates.") }
        let stay = nights(checkIn: checkIn, checkOut: checkOut)
        let granted = min(remaining, stay)
        return (granted > 0, granted, nil)
    }
}

enum OccupancyRules {
    static func level(members: Int) -> OccupancyLevel {
        if members <= 22 { return .quiet }
        if members <= 40 { return .moderate }
        return .busy
    }

    static func label(_ level: OccupancyLevel) -> String {
        switch level {
        case .quiet: return "Quiet"
        case .moderate: return "Moderate"
        case .busy: return "Busy"
        }
    }

    static func fill(_ level: OccupancyLevel) -> Double {
        switch level {
        case .quiet: return 0.68
        case .moderate: return 0.80
        case .busy: return 0.94
        }
    }
}

enum TimeRules {
    static func greeting(hour: Int) -> String {
        if hour < 12 { return "Good morning" }
        if hour < 17 { return "Good afternoon" }
        return "Good evening"
    }
}
