import SwiftUI

struct HotelsView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        let discount = MembershipRules.hotelDiscountPct(store.member.tierCode)
        let foundingLeft = max(0, (MembershipRules.tiers[store.member.tierCode]?.foundingNightsPerYear ?? 0) - store.stays.reduce(0) { $0 + $1.foundingNightsUsed })
        let stay = store.stays.first { $0.status != .cancelled && $0.status != .checkedOut }

        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                VStack(spacing: 4) {
                    Text("SOLARA").font(SolaraTheme.display(22)).tracking(6)
                    Text("HOTELS").font(SolaraTheme.ui(11, weight: .medium)).tracking(3)
                    Rectangle().fill(SolaraTheme.brass).frame(width: 72, height: 1)
                }
                .frame(maxWidth: .infinity)

                Text("YOUR STAY")
                    .font(SolaraTheme.ui(11, weight: .medium))
                    .tracking(1.6)
                    .foregroundStyle(SolaraTheme.ink.opacity(0.6))

                ForEach(Seed.hotels) { hotel in
                    Button {
                        store.selectedHotelId = hotel.id
                        store.sheet = .hotel
                    } label: {
                        HStack(spacing: 12) {
                            BundleImage(name: hotel.heroImage)
                                .frame(width: 118, height: 92)
                                .clipShape(RoundedRectangle(cornerRadius: 14))
                            VStack(alignment: .leading, spacing: 4) {
                                Text("SOLARA").font(SolaraTheme.ui(11, weight: .medium)).tracking(1.4)
                                Text(hotel.shortName).font(SolaraTheme.display(22))
                                Text(hotel.id == "hotel-comporta"
                                     ? "\(max(foundingLeft, 2)) Founding Nights Available"
                                     : "Member Rate · \(discount)% Off")
                                    .font(SolaraTheme.ui(11))
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 4)
                                    .background(SolaraTheme.surface)
                                    .clipShape(Capsule())
                            }
                            Spacer()
                            Image(systemName: "chevron.right")
                        }
                        .padding(10)
                        .background(SolaraTheme.card)
                        .clipShape(RoundedRectangle(cornerRadius: 18))
                        .foregroundStyle(SolaraTheme.ink)
                    }
                }

                HStack {
                    Image(systemName: "key")
                        .foregroundStyle(SolaraTheme.brass)
                    VStack(alignment: .leading) {
                        Text("Mobile Suite Key").font(SolaraTheme.ui(15, weight: .medium))
                        Text(stay?.mobileKeyActive == true ? "Check-in complete" : "Waiting for housekeeping")
                            .font(SolaraTheme.ui(13))
                            .foregroundStyle(SolaraTheme.ink.opacity(0.6))
                    }
                    Spacer()
                    Toggle("", isOn: Binding(
                        get: { stay?.mobileKeyActive ?? false },
                        set: { _ in
                            Task { await toggleSuiteKey() }
                        }
                    ))
                    .labelsHidden()
                    .tint(SolaraTheme.olive)
                }
                .padding(12)
                .background(SolaraTheme.card)
                .clipShape(RoundedRectangle(cornerRadius: 18))

                Text("PRE-ARRIVAL PREFERENCES")
                    .font(SolaraTheme.ui(11, weight: .medium))
                    .tracking(1.6)
                    .foregroundStyle(SolaraTheme.ink.opacity(0.6))

                pref("Circadian Lighting · \(store.preferences.circadianLighting)")
                pref("Pillow · \(store.preferences.pillow)")
                pref("First-Morning Massage · \(store.preferences.firstMorningMassageTime)")
                pref("Café Breakfast · \(store.preferences.cafeBreakfastTime)")

                Button("Order café breakfast") { store.sheet = .cafe }
                    .frame(maxWidth: .infinity)
                    .padding(12)
                    .background(SolaraTheme.surface)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
            }
            .padding(SolaraTheme.screenPadding)
        }
        .background(SolaraTheme.bg)
    }

    private func toggleSuiteKey() async {
        guard let stay = store.stays.first(where: { $0.status != .cancelled && $0.status != .checkedOut }) else { return }
        store.runtime.suiteReady = store.suiteReady
        let result = await store.pms.mobileCheckIn(stayId: stay.id)
        guard result.suiteReady, let index = store.stays.firstIndex(where: { $0.id == stay.id }) else {
            store.toast = "Housekeeping is finishing the suite. The key will wake when it is ready."
            return
        }
        store.stays[index].mobileKeyActive.toggle()
        store.stays[index].suiteReady = true
    }

    private func pref(_ label: String) -> some View {
        Button { store.sheet = .preferences } label: {
            HStack {
                Text(label).font(SolaraTheme.ui(15))
                Spacer()
                Image(systemName: "chevron.right")
            }
            .padding(.vertical, 12)
            .foregroundStyle(SolaraTheme.ink)
        }
    }
}
