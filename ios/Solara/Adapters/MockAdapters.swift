import Foundation

final class MockRuntime {
    var membershipStatus: MembershipStatus = .active
    var offline = false
    var suiteReady = true
}

final class MockAccessKeyAdapter: AccessKeyAdapter {
    private var passes: [AccessPass]
    private let runtime: MockRuntime

    init(runtime: MockRuntime, passes: [AccessPass]) {
        self.runtime = runtime
        self.passes = passes
    }

    func listPasses(memberId: String) async -> [AccessPass] {
        passes.filter { $0.memberId == memberId }
    }

    func unlock(passId: String, target: PassScope) async -> UnlockResult {
        try? await Task.sleep(nanoseconds: 250_000_000)
        if runtime.membershipStatus != .active {
            return UnlockResult(ok: false, message: "This key is resting. Concierge can restore access.", offline: runtime.offline)
        }
        guard let pass = passes.first(where: { $0.id == passId }), pass.status == .active else {
            return UnlockResult(ok: false, message: "This pass is no longer active.", offline: runtime.offline)
        }
        let message = runtime.offline
            ? "Unlocked with the cached pass. Occupancy will refresh when the club is online."
            : "Welcome back. The door is open."
        return UnlockResult(ok: true, message: message, offline: runtime.offline)
    }

    func revoke(passId: String, reason: String) async {
        passes = passes.map { pass in
            var copy = pass
            if copy.id == passId { copy.status = .revoked }
            return copy
        }
    }

    func reissue(memberId: String, deviceId: String) async -> [AccessPass] {
        passes = passes.map { pass in
            var copy = pass
            if copy.memberId == memberId {
                copy.status = .active
                copy.deviceId = deviceId
                copy.id = "\(copy.id)-reissued"
            }
            return copy
        }
        return passes.filter { $0.memberId == memberId }
    }
}

final class MockPMSAdapter: PMSAdapter {
    private let runtime: MockRuntime
    init(runtime: MockRuntime) { self.runtime = runtime }

    func searchAvailability(propertyId: String, checkIn: String, checkOut: String) async -> [HotelProperty] {
        Seed.hotels.filter { $0.id == propertyId }
    }

    func createReservation(memberId: String, propertyId: String, checkIn: String, checkOut: String, rateCode: RateCode) async -> HotelStay {
        let property = Seed.hotels.first { $0.id == propertyId }
        return HotelStay(
            id: "stay-\(UUID().uuidString)",
            memberId: memberId,
            propertyId: propertyId,
            checkIn: checkIn,
            checkOut: checkOut,
            suiteNumber: "12",
            rateCode: rateCode,
            baseRate: property?.baseRate ?? 500,
            discountPct: 15,
            foundingNightsUsed: rateCode == .foundingNight ? 2 : 0,
            status: .booked,
            suiteReady: false,
            mobileKeyActive: false
        )
    }

    func mobileCheckIn(stayId: String) async -> (suiteReady: Bool, suiteNumber: String) {
        (runtime.suiteReady, "08")
    }

    func pushPreferences(stayId: String, prefs: MemberPreferences) async {}
}

final class MockPOSAdapter: POSAdapter {
    func getMenu(clubId: String) async -> [CafeMenuItem] { Seed.menu(clubId: clubId) }
    func placeOrder(memberId: String, clubId: String, items: [CafeCartLine], fulfilAt: String) async -> String {
        "order-\(UUID().uuidString)"
    }
}

final class MockPaymentAdapter: PaymentAdapter {
    func chargeMemberAccount(memberId: String, amount: Money, ref: String) async -> PaymentResult {
        PaymentResult(ok: true, paymentId: "pay-\(UUID().uuidString)")
    }
}
