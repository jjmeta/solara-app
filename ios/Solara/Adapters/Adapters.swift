import Foundation

protocol AccessKeyAdapter {
    func listPasses(memberId: String) async -> [AccessPass]
    func unlock(passId: String, target: PassScope) async -> UnlockResult
    func revoke(passId: String, reason: String) async
    func reissue(memberId: String, deviceId: String) async -> [AccessPass]
}

protocol PMSAdapter {
    func searchAvailability(propertyId: String, checkIn: String, checkOut: String) async -> [HotelProperty]
    func createReservation(memberId: String, propertyId: String, checkIn: String, checkOut: String, rateCode: RateCode) async -> HotelStay
    func mobileCheckIn(stayId: String) async -> (suiteReady: Bool, suiteNumber: String)
    func pushPreferences(stayId: String, prefs: MemberPreferences) async
}

protocol POSAdapter {
    func getMenu(clubId: String) async -> [CafeMenuItem]
    func placeOrder(memberId: String, clubId: String, items: [CafeCartLine], fulfilAt: String) async -> String
}

protocol PaymentAdapter {
    func chargeMemberAccount(memberId: String, amount: Money, ref: String) async -> PaymentResult
}
