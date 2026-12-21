import SwiftUI

enum SolaraTheme {
    static let bg = Color(hex: 0xF5F1EA)
    static let surface = Color(hex: 0xE8DFD1)
    static let card = Color(hex: 0xFBF8F3)
    static let ink = Color(hex: 0x3B2F27)
    static let brass = Color(hex: 0xB08D57)
    static let brassLight = Color(hex: 0xD8BE8C)
    static let brassDeep = Color(hex: 0xA8844E)
    static let olive = Color(hex: 0x6B7458)
    static let terracotta = Color(hex: 0xB86B4B)
    static let azure = Color(hex: 0x2E7D96)

    static let screenPadding: CGFloat = 20
    static let cardPadding: CGFloat = 16
    static let cardRadius: CGFloat = 18
    static let buttonRadius: CGFloat = 11

    static func display(_ size: CGFloat, weight: Font.Weight = .medium) -> Font {
        .custom("CormorantGaramond-Medium", size: size).weight(weight)
    }

    static func ui(_ size: CGFloat, weight: Font.Weight = .regular) -> Font {
        switch weight {
        case .semibold: return .custom("Inter-SemiBold", size: size)
        case .medium: return .custom("Inter-Medium", size: size)
        default: return .custom("Inter-Regular", size: size)
        }
    }

    static var brassGradient: LinearGradient {
        LinearGradient(colors: [brassLight, brassDeep], startPoint: .topLeading, endPoint: .bottomTrailing)
    }
}

extension Color {
    init(hex: UInt32) {
        self.init(
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255
        )
    }
}
