import SwiftUI

struct BookView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        let club = store.selectedClub
        let sessions = store.sessions.filter { $0.clubId == club.id && store.isoDay($0.startsAt) == store.selectedDay }

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Text("Book").font(SolaraTheme.display(38))
                Text(club.name.uppercased())
                    .font(SolaraTheme.ui(11, weight: .medium))
                    .tracking(1.6)
                    .foregroundStyle(SolaraTheme.ink.opacity(0.6))

                HStack {
                    ForEach(DemoCalendar.week, id: \.self) { day in
                        let selected = store.selectedDay == day
                        Button {
                            store.selectedDay = day
                        } label: {
                            VStack {
                                Text(dow(day)).font(SolaraTheme.ui(11, weight: .medium))
                                Text(String(day.suffix(2))).font(SolaraTheme.ui(16, weight: .semibold))
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 8)
                            .background(selected ? SolaraTheme.brass : Color.clear)
                            .foregroundStyle(selected ? SolaraTheme.bg : SolaraTheme.ink)
                            .clipShape(RoundedRectangle(cornerRadius: 14))
                        }
                    }
                }

                ForEach(sessions) { session in
                    let reserved = store.bookings.contains { $0.sessionId == session.id && $0.status == .confirmed }
                    HStack(spacing: 12) {
                        BundleImage(name: session.image)
                            .frame(width: 72, height: 72)
                            .clipShape(RoundedRectangle(cornerRadius: 14))
                        VStack(alignment: .leading, spacing: 4) {
                            Text(session.title).font(SolaraTheme.ui(16, weight: .medium))
                            Text(session.subtitle).font(SolaraTheme.ui(13)).foregroundStyle(SolaraTheme.ink.opacity(0.6))
                        }
                        Spacer()
                        if reserved {
                            Image(systemName: "checkmark").foregroundStyle(SolaraTheme.olive)
                        } else {
                            Button("Reserve") {
                                store.selectedSessionId = session.id
                                store.sheet = .session
                            }
                            .font(SolaraTheme.ui(13, weight: .medium))
                            .padding(.horizontal, 12)
                            .padding(.vertical, 8)
                            .background(SolaraTheme.brass)
                            .foregroundStyle(SolaraTheme.bg)
                            .clipShape(RoundedRectangle(cornerRadius: 11))
                        }
                    }
                    .padding(10)
                    .background(SolaraTheme.card)
                    .clipShape(RoundedRectangle(cornerRadius: 18))
                }
            }
            .padding(SolaraTheme.screenPadding)
        }
        .background(SolaraTheme.bg)
        .onAppear {
            store.selectedClubId = store.travelling ? (store.activeTrip?.destinationClubId ?? store.member.homeClubId) : store.member.homeClubId
        }
    }

    private func dow(_ day: String) -> String {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        f.timeZone = TimeZone(secondsFromGMT: 0)
        guard let date = f.date(from: day) else { return "" }
        let out = DateFormatter()
        out.dateFormat = "EEE"
        out.timeZone = TimeZone(secondsFromGMT: 0)
        return out.string(from: date).uppercased()
    }
}
