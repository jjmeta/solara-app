import SwiftUI

struct HomeView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        let club = store.travelling ? (Seed.clubs.first { $0.id == store.activeTrip?.destinationClubId } ?? store.homeClub) : store.homeClub
        let hour = Calendar.current.component(.hour, from: Date())
        let keyDisabled = store.member.status != .active || store.passes.allSatisfy { $0.status != .active }

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Text("SOLARA")
                    .font(SolaraTheme.display(22))
                    .tracking(6)
                    .frame(maxWidth: .infinity)
                    .onLongPressGesture { store.sheet = .demo }

                Text("\(TimeRules.greeting(hour: hour)),\n\(store.member.firstName)")
                    .font(SolaraTheme.display(36))
                    .foregroundStyle(SolaraTheme.ink)

                VStack(alignment: .leading, spacing: 10) {
                    Text("\(club.name) · \(OccupancyRules.label(store.occupancy.level)) · \(store.occupancy.membersInClub) members in club")
                        .font(SolaraTheme.ui(13))
                    GeometryReader { geo in
                        ZStack(alignment: .leading) {
                            Capsule().fill(SolaraTheme.surface)
                            Capsule()
                                .fill(meterColor(store.occupancy.level))
                                .frame(width: geo.size.width * OccupancyRules.fill(store.occupancy.level))
                        }
                    }
                    .frame(height: 8)
                    if store.offline {
                        Text("LAST READING · 9:41")
                            .font(SolaraTheme.ui(11, weight: .medium))
                            .tracking(1.4)
                            .foregroundStyle(SolaraTheme.ink.opacity(0.6))
                    }
                }
                .padding(14)
                .background(SolaraTheme.card)
                .clipShape(RoundedRectangle(cornerRadius: SolaraTheme.cardRadius))

                Button {
                    if keyDisabled { store.sheet = .concierge }
                    else { Task { await store.tapUnlock() } }
                } label: {
                    HStack {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("Tap to Unlock").font(SolaraTheme.display(28))
                            Text("Club Door · \(store.member.lockerLabel) · \(store.member.suiteLabel)")
                                .font(SolaraTheme.ui(13))
                        }
                        Spacer()
                        Image(systemName: "wave.3.right")
                            .font(.title)
                    }
                    .padding(18)
                    .foregroundStyle(SolaraTheme.ink)
                    .background(SolaraTheme.brassGradient)
                    .clipShape(RoundedRectangle(cornerRadius: 20))
                    .opacity(keyDisabled ? 0.7 : 1)
                    .grayscale(keyDisabled ? 0.7 : 0)
                }

                HStack(spacing: 8) {
                    quick("Book Class", "leaf") { store.tab = .book }
                    quick("Biohacking", "waveform.path.ecg") { store.tab = .book }
                    quick("Café Order", "cup.and.saucer") { store.sheet = .cafe }
                    quick("Focus Booth", "door.left.hand.closed") { store.tab = .book }
                }

                VStack(alignment: .leading, spacing: 0) {
                    Text("Today").font(SolaraTheme.display(22)).padding(.bottom, 8)
                    ForEach(store.todayBookings) { booking in
                        if let session = store.sessions.first(where: { $0.id == booking.sessionId }) {
                            Button {
                                store.selectedBookingId = booking.id
                                store.sheet = .cancel
                            } label: {
                                HStack {
                                    Text(timeLabel(session.startsAt)).frame(width: 52, alignment: .leading)
                                    Text(session.kind == .class ? "Reformer Pilates" : session.kind == .thermal ? "Contrast Therapy" : session.title)
                                    Spacer()
                                    Image(systemName: "chevron.right")
                                }
                                .font(SolaraTheme.ui(15))
                                .padding(.vertical, 12)
                            }
                            .foregroundStyle(SolaraTheme.ink)
                        }
                    }
                }
                .padding(14)
                .background(SolaraTheme.card)
                .clipShape(RoundedRectangle(cornerRadius: SolaraTheme.cardRadius))
            }
            .padding(SolaraTheme.screenPadding)
        }
        .background(SolaraTheme.bg)
    }

    private func quick(_ title: String, _ icon: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 6) {
                Image(systemName: icon)
                Text(title).font(SolaraTheme.ui(11)).multilineTextAlignment(.center)
            }
            .frame(maxWidth: .infinity, minHeight: 78)
            .background(SolaraTheme.card)
            .clipShape(RoundedRectangle(cornerRadius: 16))
            .foregroundStyle(SolaraTheme.ink)
        }
    }

    private func meterColor(_ level: OccupancyLevel) -> Color {
        switch level {
        case .quiet: return SolaraTheme.olive
        case .moderate: return SolaraTheme.brass
        case .busy: return SolaraTheme.terracotta
        }
    }

    private func timeLabel(_ date: Date) -> String {
        let f = DateFormatter()
        f.timeZone = TimeZone(identifier: "Asia/Dubai")
        f.dateFormat = "HH:mm"
        return f.string(from: date)
    }
}
