import SwiftUI

struct PassportView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        let club = store.selectedClub
        let trip = store.trips.first { $0.destinationClubId == club.id && $0.status != .cancelled }
        let remaining = MembershipRules.remainingVisits(tier: store.member.tierCode, ledger: store.ledger, memberId: store.member.id, clubId: club.id, year: 2026)

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("GLOBAL PASSPORT & TRAVELLING MODE")
                            .font(SolaraTheme.ui(11, weight: .medium))
                            .tracking(1.6)
                            .foregroundStyle(SolaraTheme.ink.opacity(0.6))
                        Text("Global Passport").font(SolaraTheme.display(36))
                    }
                    Spacer()
                    Button { store.sheet = .profile } label: { Image(systemName: "line.3.horizontal") }
                        .foregroundStyle(SolaraTheme.ink)
                }

                ScrollView(.horizontal, showsIndicators: false) {
                    HStack {
                        ForEach(Seed.clubs) { item in
                            Button(item.shortCity) { store.selectedClubId = item.id }
                                .font(SolaraTheme.ui(13))
                                .padding(.horizontal, 12)
                                .padding(.vertical, 8)
                                .background(store.selectedClubId == item.id ? SolaraTheme.brass : SolaraTheme.surface)
                                .foregroundStyle(store.selectedClubId == item.id ? SolaraTheme.bg : SolaraTheme.ink)
                                .clipShape(Capsule())
                        }
                    }
                }

                HStack(spacing: 12) {
                    BundleImage(name: club.heroImage)
                        .frame(width: 118, height: 118)
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                    VStack(alignment: .leading, spacing: 6) {
                        Text(trip == nil ? club.name : "Travelling to \(club.shortCity)")
                            .font(SolaraTheme.display(22))
                        if let trip {
                            Text("\(club.shortCity) · \(trip.startsOn.suffix(2))–\(trip.endsOn.suffix(2)) May")
                                .font(SolaraTheme.ui(13))
                        } else {
                            Button("Plan a trip") { store.sheet = .trip }
                                .font(SolaraTheme.ui(13, weight: .medium))
                        }
                    }
                    Spacer()
                }
                .padding(10)
                .background(SolaraTheme.card)
                .clipShape(RoundedRectangle(cornerRadius: 18))

                if let trip {
                    tick(trip.visitorLocker, "Visitor Locker Reserved")
                    tick(trip.kitRequested, "Kit Size \(trip.kitSize.rawValue) Laundered & Ready")
                }

                Text(remaining == nil ? "UNLIMITED RECIPROCAL VISITS" : "\(remaining!) RECIPROCAL VISITS REMAINING THIS YEAR")
                    .font(SolaraTheme.ui(11, weight: .medium))
                    .tracking(1.4)
                    .foregroundStyle(SolaraTheme.ink.opacity(0.6))

                VStack(alignment: .leading, spacing: 10) {
                    Text(club.name).font(SolaraTheme.display(26))
                    Text("Member Club & Workspace").font(SolaraTheme.ui(13))
                    HStack {
                        Button("Book Club Visit") { store.tab = .book }
                        Button("Book Focus Booth") { store.tab = .book }
                    }
                    .font(SolaraTheme.ui(12))
                    .buttonStyle(.bordered)
                    .tint(SolaraTheme.ink)
                }
                .padding(16)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(SolaraTheme.brassGradient)
                .clipShape(RoundedRectangle(cornerRadius: 20))

                if trip != nil {
                    Button {
                        Task { await store.tapUnlock() }
                    } label: {
                        HStack {
                            Image(systemName: "globe")
                            VStack(alignment: .leading) {
                                Text("DIGITAL KEY").font(SolaraTheme.ui(13, weight: .semibold)).tracking(1.4)
                                Text("GLOBAL PASSPORT").font(SolaraTheme.ui(11, weight: .medium)).tracking(1.4)
                            }
                            Spacer()
                            Image(systemName: "wave.3.right")
                        }
                        .padding(16)
                        .foregroundStyle(SolaraTheme.ink)
                        .background(SolaraTheme.brassGradient)
                        .clipShape(RoundedRectangle(cornerRadius: 20))
                    }
                    Button("Cancel trip") { if let trip { store.cancelTrip(trip.id) } }
                        .frame(maxWidth: .infinity)
                        .padding(12)
                        .background(SolaraTheme.surface)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                }
            }
            .padding(SolaraTheme.screenPadding)
        }
        .background(SolaraTheme.bg)
        .onAppear {
            if let dest = store.activeTrip?.destinationClubId { store.selectedClubId = dest }
        }
    }

    private func tick(_ on: Bool, _ label: String) -> some View {
        HStack {
            Image(systemName: on ? "checkmark.circle.fill" : "circle")
                .foregroundStyle(SolaraTheme.olive)
            Text(label).font(SolaraTheme.ui(15))
        }
    }
}
