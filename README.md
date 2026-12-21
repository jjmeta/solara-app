# SOLARA Member App — Phase 1

Interactive Phase 1 of the SOLARA member experience: digital key, bookings, Global Passport, café pre-order, and SOLARA Hotels. Everything runs on seeded data and mock adapters. There are no live payments, vendor SDKs, or secrets.

Jeremy’s stack for this phase:

| Folder | What it is |
|---|---|
| [`ios/`](ios/) | Native SwiftUI app (iOS 17+) with XcodeGen, `@Observable` store, domain rules, and protocol adapters |
| [`web-preview/`](web-preview/) | Clickable React + TypeScript + Vite preview in an iPhone frame, so the same flows can be tested in a browser |

## Design

Sunlit Limestone `#F5F1EA`, Warm Travertine `#E8DFD1`, Deep Espresso Bronze `#3B2F27`, Brushed Brass `#B08D57`, Olive Leaf `#6B7458`, Terracotta Clay `#B86B4B`, Mediterranean Azure `#2E7D96`. Display type is Cormorant Garamond; UI type is Inter.

## Run the web preview

```bash
cd web-preview
npm install
npm run dev
```

Open the local URL Vite prints. On a wide screen the app sits in an iPhone frame with a demo panel on the right. On a narrow screen it fills the viewport; use the small **DEMO** chip for the same controls.

```bash
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
```

## Open the SwiftUI app

```bash
brew install xcodegen
cd ios
xcodegen generate
open Solara.xcodeproj
```

Run the **Solara** scheme on an iPhone simulator. Long-press the SOLARA wordmark on Home for demo controls. See [`ios/README.md`](ios/README.md).

## Demo controls

Switch Tier 1 vs Tier 2, occupancy, membership status, offline door mode, suite housekeeping, travelling, visitor cap, and full-class waitlist. Reset restores the seed: Jeremy, home club Dubai, Lisbon trip 12–18 May, Comporta stay.

## Adapters

UI and store talk only to:

- `AccessKeyAdapter` — NFC / Wallet keys
- `PMSAdapter` — hotel stays and suite readiness
- `POSAdapter` — café menu and orders
- `PaymentAdapter` — member-account charges

Phase 1 binds mock implementations with short simulated latency. Phase 2 can swap in a live backend behind the same protocols.

## Domain rules covered

- Tier 1: 14 reciprocal visits per club per year, 15% off hotels
- Tier 2: unlimited visits, 20% off hotels, 2 founding nights on shoulder / off-peak dates
- Holds, full-class waitlist, late-cancellation notice, contrast waiver
- Trip cancel releases locker and kit; hotel booking creates a trip
- Frozen / lapsed membership greys the key and offers concierge
- Offline cached pass still unlocks
- Lost-phone revoke and reissue
