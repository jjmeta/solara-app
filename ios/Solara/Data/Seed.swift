import Foundation

enum Seed {
    static let clubs: [Club] = [
        Club(id: "club-dubai", slug: "dubai", name: "SOLARA Dubai", city: "Dubai", shortCity: "Dubai", timezone: "Asia/Dubai", heroImage: "club-dubai", visitorPeakCap: 8, cancellationWindowMinutes: 120),
        Club(id: "club-lisbon", slug: "lisbon", name: "Lisbon Príncipe Real", city: "Lisbon", shortCity: "Lisbon", timezone: "Europe/Lisbon", heroImage: "club-lisbon", visitorPeakCap: 6, cancellationWindowMinutes: 120),
        Club(id: "club-milan", slug: "milan", name: "Milan Brera", city: "Milan", shortCity: "Milan", timezone: "Europe/Rome", heroImage: "club-milan", visitorPeakCap: 6, cancellationWindowMinutes: 120),
        Club(id: "club-capetown", slug: "cape-town", name: "Cape Town Atlantic Seaboard", city: "Cape Town", shortCity: "Cape Town", timezone: "Africa/Johannesburg", heroImage: "club-capetown", visitorPeakCap: 6, cancellationWindowMinutes: 180),
        Club(id: "club-bali", slug: "bali", name: "Bali Canggu / Pererenan", city: "Bali", shortCity: "Bali", timezone: "Asia/Makassar", heroImage: "club-bali", visitorPeakCap: 6, cancellationWindowMinutes: 120),
    ]

    static let hotels: [HotelProperty] = [
        HotelProperty(id: "hotel-winelands", slug: "cape-winelands", name: "SOLARA Cape Winelands", shortName: "Cape Winelands", clubId: "club-capetown", heroImage: "hotel-winelands", baseRate: 620, currency: "EUR"),
        HotelProperty(id: "hotel-comporta", slug: "comporta", name: "SOLARA Comporta", shortName: "Comporta", clubId: "club-lisbon", heroImage: "hotel-comporta", baseRate: 540, currency: "EUR"),
    ]

    static let member = Member(
        id: "member-jeremy",
        fullName: "Jeremy Moran",
        firstName: "Jeremy",
        homeClubId: "club-dubai",
        tierCode: .homePassport,
        status: .active,
        kitSize: .l,
        lockerLabel: "Locker #14",
        suiteLabel: "Suite 08",
        dietaryNotes: "No shellfish",
        contrastWaiverSignedAt: nil
    )

    static let preferences = MemberPreferences(
        circadianLighting: "Warm",
        pillow: "Firm",
        firstMorningMassageTime: "07:30",
        cafeBreakfastTime: "08:30"
    )

    static func date(_ iso: String) -> Date {
        ISO8601DateFormatter().date(from: iso) ?? Date()
    }

    static func sessions() -> [ClubSession] {
        var items: [ClubSession] = []
        let templates: [(SessionKind, String, String, Int, Int, String, Bool, String)] = [
            (.class, "Sunlit Reformer Pilates", "08:30", 8, 5, "session-pilates", false, "Reformer Studio"),
            (.thermal, "Contrast Therapy Circuit", "Sauna + 4°C Plunge", 6, 3, "session-contrast", true, "Thermal Sanctuary"),
            (.massage, "Deep Tissue Sports Massage", "60 min", 1, 0, "session-massage", false, "Treatment Suite"),
            (.focusBooth, "Focus Pavilion", "Soundproof Booth #2", 1, 0, "session-booth", false, "Focus Pavilion"),
            (.padel, "Architectural Padel Court", "90 min · Court 1", 4, 2, "session-padel", false, "Padel Court 1"),
        ]
        for club in clubs {
            for day in DemoCalendar.week {
                for t in templates {
                    let startHour: String
                    switch t.0 {
                    case .class: startHour = "04:30:00"
                    case .thermal: startHour = "13:00:00"
                    case .massage: startHour = "07:00:00"
                    case .focusBooth: startHour = "10:00:00"
                    default: startHour = "12:00:00"
                    }
                    let start = date("\(day)T\(startHour)Z")
                    items.append(
                        ClubSession(
                            id: "\(club.id)-\(day)-\(t.0.rawValue)",
                            clubId: club.id,
                            kind: t.0,
                            title: t.1,
                            subtitle: t.2,
                            startsAt: start,
                            endsAt: start.addingTimeInterval(3600),
                            capacity: t.3,
                            bookedCount: day == "2026-05-15" && t.0 == .class ? t.3 : t.4,
                            creditCost: 1,
                            image: t.5,
                            requiresWaiver: t.6,
                            room: t.7,
                            visitorCount: club.id == "club-lisbon" && t.0 == .focusBooth ? 6 : 2
                        )
                    )
                }
            }
        }
        return items
    }

    static let trip = Trip(
        id: "trip-lisbon",
        memberId: member.id,
        destinationClubId: "club-lisbon",
        startsOn: "2026-05-12",
        endsOn: "2026-05-18",
        source: "manual",
        hotelStayId: nil,
        status: .planned,
        visitorLocker: true,
        kitRequested: true,
        kitSize: .l
    )

    static let stay = HotelStay(
        id: "stay-comporta",
        memberId: member.id,
        propertyId: "hotel-comporta",
        checkIn: "2026-05-12",
        checkOut: "2026-05-16",
        suiteNumber: "08",
        rateCode: .member,
        baseRate: 540,
        discountPct: 15,
        foundingNightsUsed: 0,
        status: .checkedIn,
        suiteReady: true,
        mobileKeyActive: true
    )

    static let bookings: [Booking] = [
        Booking(id: "booking-pilates-today", memberId: member.id, sessionId: "club-dubai-2026-05-13-class", clubId: "club-dubai", status: .confirmed, holdExpiresAt: nil, isVisit: false, tripId: nil, createdAt: Date(), cancelledAt: nil, waitlistPosition: nil),
        Booking(id: "booking-contrast-today", memberId: member.id, sessionId: "club-dubai-2026-05-13-thermal", clubId: "club-dubai", status: .confirmed, holdExpiresAt: nil, isVisit: false, tripId: nil, createdAt: Date(), cancelledAt: nil, waitlistPosition: nil),
    ]

    static let passes: [AccessPass] = [
        AccessPass(id: "pass-dubai-door", memberId: member.id, scope: .clubDoor, status: .active, deviceId: "device-demo"),
        AccessPass(id: "pass-suite", memberId: member.id, scope: .suite, status: .active, deviceId: "device-demo"),
    ]

    static let ledger: [VisitLedgerEntry] = [
        VisitLedgerEntry(id: "visit-1", memberId: member.id, clubId: "club-lisbon", bookingId: "seed-visit", year: 2026, delta: 1),
    ]

    static func menu(clubId: String) -> [CafeMenuItem] {
        [
            CafeMenuItem(id: "\(clubId)-espresso", clubId: clubId, category: "Coffee", name: "Limestone Espresso", description: "Single origin, served short.", price: 6, modifiers: [CafeModifier(id: "oat", name: "Oat milk", price: 1)]),
            CafeMenuItem(id: "\(clubId)-matcha", clubId: clubId, category: "Coffee", name: "Ceremonial Matcha", description: "Stone-ground, warm or iced.", price: 8, modifiers: [CafeModifier(id: "iced", name: "Iced", price: 0)]),
            CafeMenuItem(id: "\(clubId)-bowl", clubId: clubId, category: "Kitchen", name: "Harvest Grain Bowl", description: "Freekeh, citrus, herbs, olive oil.", price: 18, modifiers: []),
            CafeMenuItem(id: "\(clubId)-cake", clubId: clubId, category: "Kitchen", name: "Olive Oil Cake", description: "Citrus glaze, afternoon slice.", price: 9, modifiers: []),
        ]
    }
}
