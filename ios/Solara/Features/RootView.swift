import SwiftUI
import UIKit

struct RootView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        @Bindable var store = store
        TabView(selection: $store.tab) {
            HomeView()
                .tabItem { Label("Home", systemImage: "house.fill") }
                .tag(AppTab.home)
            BookView()
                .tabItem { Label("Book", systemImage: "calendar") }
                .tag(AppTab.book)
            PassportView()
                .tabItem { Label("Passport", systemImage: "globe") }
                .tag(AppTab.passport)
            HotelsView()
                .tabItem { Label("Hotels", systemImage: "building.2") }
                .tag(AppTab.hotels)
        }
        .background(SolaraTheme.bg)
        .sheet(item: $store.sheet) { sheet in
            SheetHost(sheet: sheet)
                .presentationDetents([.medium, .large])
        }
        .overlay(alignment: .bottom) {
            if let toast = store.toast {
                Text(toast)
                    .font(SolaraTheme.ui(13))
                    .padding(12)
                    .background(SolaraTheme.ink)
                    .foregroundStyle(SolaraTheme.bg)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
                    .padding(.bottom, 64)
                    .onAppear {
                        DispatchQueue.main.asyncAfter(deadline: .now() + 2.8) {
                            store.toast = nil
                        }
                    }
            }
        }
    }
}

struct SheetHost: View {
    @Environment(AppStore.self) private var store
    let sheet: AppSheet

    var body: some View {
        NavigationStack {
            Group {
                switch sheet {
                case .nfc: NFCSheet()
                case .session: SessionSheet()
                case .waiver: WaiverSheet()
                case .cafe: CafeSheet()
                case .trip: TripSheet()
                case .hotel: HotelSheet()
                case .preferences: PreferencesSheet()
                case .profile: ProfileSheet()
                case .demo: DemoSheet()
                case .concierge: ConciergeSheet()
                case .lostPhone: LostPhoneSheet()
                case .cancel: CancelSheet()
                }
            }
            .padding()
            .background(SolaraTheme.bg)
        }
    }
}

struct BundleImage: View {
    let name: String
    var body: some View {
        if let url = Bundle.main.url(forResource: name, withExtension: "jpg"),
           let data = try? Data(contentsOf: url),
           let image = UIImage(data: data) {
            Image(uiImage: image).resizable().scaledToFill()
        } else {
            SolaraTheme.surface
        }
    }
}
