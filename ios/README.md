# SOLARA Member — iOS (SwiftUI)

Native iOS 17+ member app for Phase 1. Domain rules live in `Solara/Domain` and are unit-tested without UI. Vendor touchpoints go through protocol adapters with mock implementations.

## Generate and open in Xcode

This folder ships an [XcodeGen](https://github.com/yonaskolb/XcodeGen) spec rather than a committed `.xcodeproj`.

```bash
brew install xcodegen
cd ios
xcodegen generate
open Solara.xcodeproj
```

Then choose an iPhone simulator and run the **Solara** scheme. Unit tests are in the **SolaraTests** target.

## Demo controls

Long-press the SOLARA wordmark on Home, or use the hidden Demo sheet, to switch:

- Tier 1 Home + Global Passport vs Tier 2 Founding Global
- Occupancy Quiet / Moderate / Busy
- Membership Active / Frozen / Lapsed
- Offline door mode
- Suite housekeeping ready

## Architecture

- `Theme.swift` — SOLARA colour, type, and spacing tokens
- `Domain/` — membership tiers, reciprocal visits, founding nights, booking holds, occupancy
- `Adapters/` — `AccessKeyAdapter`, `PMSAdapter`, `POSAdapter`, `PaymentAdapter` plus mocks
- `Store/AppStore.swift` — `@Observable` app state
- `Features/` — Home, Book, Passport, Hotels, Café, NFC, and sheets

No live billing, no vendor SDKs, no secrets.
