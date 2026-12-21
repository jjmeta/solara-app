import SwiftUI

@main
struct SolaraApp: App {
    @State private var store = AppStore()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .tint(SolaraTheme.brass)
        }
    }
}
