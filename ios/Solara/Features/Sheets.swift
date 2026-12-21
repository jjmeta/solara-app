import SwiftUI

struct NFCSheet: View {
    @Environment(AppStore.self) private var store
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Tap to Unlock").font(SolaraTheme.display(28))
            Text(store.nfcMessage ?? "Holding the pass to the reader…")
            if store.offline { Text("Offline mode is on. The cached pass still opens the door.") }
            Button("Unlock locker") { Task { await store.tapUnlock(target: .locker) } }
            Button("Unlock suite") { Task { await store.tapUnlock(target: .suite) } }
            Button("Done") { store.sheet = nil }.buttonStyle(.borderedProminent)
        }
    }
}

struct SessionSheet: View {
    @Environment(AppStore.self) private var store
    @State private var message: String?
    var body: some View {
        let session = store.sessions.first { $0.id == store.selectedSessionId }
        VStack(alignment: .leading, spacing: 12) {
            Text(session?.title ?? "Session").font(SolaraTheme.display(28))
            Text(session?.room ?? "")
            Text(BookingRules.policyCopy(windowMinutes: store.selectedClub.cancellationWindowMinutes))
            if let message { Text(message) }
            if store.holdBookingId == nil {
                Button("Hold and review") {
                    if let id = session?.id {
                        let result = store.beginHold(sessionId: id)
                        if result == "full" { message = "This session is full." }
                        else if let result, result != "waiver" { message = result }
                    }
                }
                .buttonStyle(.borderedProminent)
            } else {
                Button("Confirm reservation") { store.confirmHold() }
                    .buttonStyle(.borderedProminent)
            }
            if message == "This session is full.", let id = session?.id {
                Button("Join Waitlist") { store.joinWaitlist(sessionId: id) }
            }
        }
    }
}

struct WaiverSheet: View {
    @Environment(AppStore.self) private var store
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Contrast therapy waiver").font(SolaraTheme.display(28))
            Text("First use of the thermal circuit asks for a short health acknowledgement. It is stored on your profile and kept apart from membership records.")
            Button("I understand and wish to continue") {
                store.member.contrastWaiverSignedAt = Date()
                store.sheet = .session
            }
            .buttonStyle(.borderedProminent)
        }
    }
}

struct CafeSheet: View {
    @Environment(AppStore.self) private var store
    var body: some View {
        let clubId = store.travelling ? store.selectedClubId : store.member.homeClubId
        VStack(alignment: .leading, spacing: 12) {
            Text("SOLARA Café").font(SolaraTheme.display(28))
            Text("Dietary note on file: \(store.member.dietaryNotes)")
            ForEach(Seed.menu(clubId: clubId)) { item in
                HStack {
                    VStack(alignment: .leading) {
                        Text(item.name)
                        Text(item.description).font(SolaraTheme.ui(13)).foregroundStyle(.secondary)
                    }
                    Spacer()
                    Button("Add") { store.cart.append(CafeCartLine(itemId: item.id, quantity: 1, modifierIds: [])) }
                }
            }
            Button("Place order · pickup 08:30") {
                Task {
                    _ = await store.payments.chargeMemberAccount(memberId: store.member.id, amount: Money(amount: 18, currency: "EUR"), ref: "cafe")
                    _ = await store.pos.placeOrder(memberId: store.member.id, clubId: clubId, items: store.cart, fulfilAt: "08:30")
                    store.cart = []
                    store.toast = "Order received. Pickup at 08:30."
                    store.sheet = nil
                }
            }
            .buttonStyle(.borderedProminent)
            .disabled(store.cart.isEmpty)
        }
    }
}

struct TripSheet: View {
    @Environment(AppStore.self) private var store
    @State private var clubId = "club-milan"
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Plan a trip").font(SolaraTheme.display(28))
            Picker("Club", selection: $clubId) {
                ForEach(Seed.clubs.filter { $0.id != store.member.homeClubId }) { club in
                    Text(club.name).tag(club.id)
                }
            }
            Button("Send to concierge") {
                store.createTrip(clubId: clubId, startsOn: "2026-06-02", endsOn: "2026-06-08")
            }
            .buttonStyle(.borderedProminent)
        }
    }
}

struct HotelSheet: View {
    @Environment(AppStore.self) private var store
    @State private var founding = false
    var body: some View {
        let hotel = Seed.hotels.first { $0.id == store.selectedHotelId }
        VStack(alignment: .leading, spacing: 12) {
            Text(hotel?.name ?? "Hotel").font(SolaraTheme.display(28))
            Text("Direct member booking. No comparison with other travel sites.")
            Text("Member rate \(MembershipRules.hotelDiscountPct(store.member.tierCode))% off")
            Toggle("Use founding nights when eligible", isOn: $founding)
            Button("Reserve stay") {
                Task { await store.bookHotel(propertyId: hotel?.id ?? "", checkIn: "2026-05-20", checkOut: "2026-05-23", founding: founding) }
            }
            .buttonStyle(.borderedProminent)
        }
    }
}

struct PreferencesSheet: View {
    @Environment(AppStore.self) private var store
    var body: some View {
        @Bindable var store = store
        VStack(alignment: .leading, spacing: 12) {
            Text("Pre-arrival preferences").font(SolaraTheme.display(28))
            Picker("Lighting", selection: $store.preferences.circadianLighting) {
                Text("Warm").tag("Warm"); Text("Soft daylight").tag("Soft daylight")
            }
            Picker("Pillow", selection: $store.preferences.pillow) {
                Text("Firm").tag("Firm"); Text("Soft").tag("Soft")
            }
            Button("Save") {
                Task { await store.pms.pushPreferences(stayId: store.stays.first?.id ?? "", prefs: store.preferences) }
                store.toast = "Preferences saved for every SOLARA Hotel."
                store.sheet = nil
            }
            .buttonStyle(.borderedProminent)
        }
    }
}

struct ProfileSheet: View {
    @Environment(AppStore.self) private var store
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(store.member.fullName).font(SolaraTheme.display(28))
            Text(MembershipRules.tiers[store.member.tierCode]?.name ?? "")
            Button("New trip") { store.sheet = .trip }
            Button("Lost phone") { store.sheet = .lostPhone }
            Button("Demo controls") { store.sheet = .demo }
        }
    }
}

struct ConciergeSheet: View {
    @Environment(AppStore.self) private var store
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Concierge").font(SolaraTheme.display(28))
            Text("Your membership key is resting. Write to concierge and we will restore access without a fuss.")
            Button("Close") { store.sheet = nil }
        }
    }
}

struct LostPhoneSheet: View {
    @Environment(AppStore.self) private var store
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Lost phone").font(SolaraTheme.display(28))
            Button("Revoke keys") {
                Task {
                    for pass in store.passes { await store.access.revoke(passId: pass.id, reason: "lost") }
                    store.passes = store.passes.map { var p = $0; p.status = .revoked; return p }
                }
            }
            Button("Reissue to this phone") {
                Task { store.passes = await store.access.reissue(memberId: store.member.id, deviceId: "device-2") }
                store.sheet = nil
            }
            .buttonStyle(.borderedProminent)
        }
    }
}

struct CancelSheet: View {
    @Environment(AppStore.self) private var store
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Release this booking?").font(SolaraTheme.display(28))
            Text(BookingRules.policyCopy(windowMinutes: store.homeClub.cancellationWindowMinutes))
            Button("Cancel booking") { store.confirmCancel() }.buttonStyle(.borderedProminent)
        }
    }
}

struct DemoSheet: View {
    @Environment(AppStore.self) private var store
    var body: some View {
        @Bindable var store = store
        Form {
            Picker("Tier", selection: $store.member.tierCode) {
                Text("Tier 1 · Home + Passport").tag(TierCode.homePassport)
                Text("Tier 2 · Founding Global").tag(TierCode.foundingGlobal)
            }
            Picker("Occupancy", selection: Binding(
                get: { store.occupancyOverride ?? .quiet },
                set: { store.occupancyOverride = $0 }
            )) {
                Text("Quiet").tag(OccupancyLevel.quiet)
                Text("Moderate").tag(OccupancyLevel.moderate)
                Text("Busy").tag(OccupancyLevel.busy)
            }
            Picker("Status", selection: $store.member.status) {
                Text("Active").tag(MembershipStatus.active)
                Text("Frozen").tag(MembershipStatus.frozen)
                Text("Lapsed").tag(MembershipStatus.lapsed)
            }
            Toggle("Offline door mode", isOn: $store.offline)
            Toggle("Suite housekeeping ready", isOn: $store.suiteReady)
            Toggle("Travelling now", isOn: $store.travelling)
            Toggle("Visitor cap", isOn: $store.visitorCap)
            Toggle("Full class", isOn: $store.fullClass)
            Button("Reset seed data") { store.reset() }
        }
    }
}
