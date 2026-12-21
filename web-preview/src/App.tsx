import { useEffect, useMemo, useState } from 'react'
import {
  IconBook,
  IconBooth,
  IconCheck,
  IconCup,
  IconGlobe,
  IconHome,
  IconHotels,
  IconLeaf,
  IconNfc,
  IconPassport,
  IconPulse,
  IconTemple,
} from './components/Icons'
import { DEMO_WEEK, formatDayLabel, formatTimeInZone, formatTripRange, greetingForHour, hourInTimeZone, occupancyFill, occupancyLabel } from './domain'
import { hotelDiscountPct, TIERS } from './domain/membership'
import { nearbyAlternativeTimes } from './domain/booking'
import { foundingNightsEligible, quoteStay } from './domain/hotels'
import type { KitSize, SessionKind } from './domain/types'
import { useStore } from './state/store'

const FILTERS: Array<{ id: SessionKind | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'class', label: 'Classes' },
  { id: 'thermal', label: 'Thermal' },
  { id: 'massage', label: 'Massage' },
  { id: 'focus_booth', label: 'Focus' },
  { id: 'padel', label: 'Padel' },
]

export default function App() {
  const store = useStore()
  const [now] = useState(() => new Date())

  useEffect(() => {
    if (!store.toast) return
    const id = window.setTimeout(() => store.clearToast(), 3200)
    return () => window.clearTimeout(id)
  }, [store.toast, store])

  return (
    <div className="stage">
      <div className="phone" data-testid="phone">
        <div className="island" />
        <div className="status-bar">
          <span>9:41</span>
          <span className="status-icons" aria-hidden>
            ●●● ▮
          </span>
        </div>
        <button className="demo-fab" onClick={() => store.openOverlay('demo')} aria-label="Demo controls">
          DEMO
        </button>
        <main className="screen">
          {store.tab === 'home' && <HomeScreen now={now} />}
          {store.tab === 'book' && <BookScreen />}
          {store.tab === 'passport' && <PassportScreen />}
          {store.tab === 'hotels' && <HotelsScreen />}
        </main>
        <TabBar />
        <div className="home-indicator" />
        {store.overlay && <Overlay />}
        {store.toast && (
          <div className="toast" data-toast data-testid="toast">
            {store.toast}
          </div>
        )}
      </div>
      <DemoPanel />
    </div>
  )
}

function TabBar() {
  const { tab, setTab } = useStore()
  const items = [
    { id: 'home' as const, label: 'Home', icon: IconHome },
    { id: 'book' as const, label: 'Book', icon: IconBook },
    { id: 'passport' as const, label: 'Passport', icon: IconPassport },
    { id: 'hotels' as const, label: 'Hotels', icon: IconHotels },
  ]
  return (
    <nav className="tabbar" aria-label="Primary">
      {items.map((item) => (
        <button
          key={item.id}
          className={`tab ${tab === item.id ? 'active' : ''}`}
          onClick={() => setTab(item.id)}
          data-testid={`tab-${item.id}`}
        >
          <item.icon active={tab === item.id} />
          {item.label}
        </button>
      ))}
    </nav>
  )
}

function HomeScreen({ now }: { now: Date }) {
  const store = useStore()
  const club = store.travelling ? store.clubs.find((c) => c.id === store.activeTrip?.destinationClubId) ?? store.homeClub : store.homeClub
  const hour = hourInTimeZone(now, club.timezone)
  const greeting = greetingForHour(hour)
  const occ = store.occupancyNow
  const fill = occupancyFill(occ.level)
  const keyDisabled = store.member.status !== 'active' || store.passes.every((p) => p.status !== 'active')

  return (
    <div data-testid="screen-home">
      <div className="wordmark">SOLARA</div>
      <h1 className="serif greeting">
        {greeting},
        <br />
        {store.member.firstName}
      </h1>
      <section className="card occupancy">
        <div className="occupancy-row">
          <span>
            {club.name} · {occupancyLabel(occ.level)} · {occ.membersInClub} members in club
          </span>
        </div>
        <div className={`meter ${occ.level}`} aria-label={`Occupancy ${occupancyLabel(occ.level)}`}>
          <span style={{ width: `${fill * 100}%` }} />
        </div>
        {store.demo.offline && <p className="micro" style={{ marginTop: 8 }}>Last reading · 9:41</p>}
      </section>
      <button
        className={`brass-card key-card ${keyDisabled ? 'disabled' : ''}`}
        onClick={() => (keyDisabled ? store.openOverlay('concierge') : store.tapUnlock('club_door'))}
        data-testid="tap-unlock"
      >
        <div>
          <h2>Tap to Unlock</h2>
          <p>
            Club Door · {store.member.lockerLabel} · {store.member.suiteLabel}
          </p>
        </div>
        <span className="nfc-mark">
          <IconNfc />
        </span>
      </button>
      <div className="quick-grid">
        <button className="quick" onClick={() => { store.setBookFilter('class'); store.setTab('book') }} data-testid="quick-class">
          <IconLeaf /> Book Class
        </button>
        <button className="quick" onClick={() => { store.setBookFilter('thermal'); store.setTab('book') }} data-testid="quick-bio">
          <IconPulse /> Biohacking
        </button>
        <button className="quick" onClick={() => store.openOverlay('cafe')} data-testid="quick-cafe">
          <IconCup /> Café Order
        </button>
        <button className="quick" onClick={() => { store.setBookFilter('focus_booth'); store.setTab('book') }} data-testid="quick-booth">
          <IconBooth /> Focus Booth
        </button>
      </div>
      <section className="card today">
        <h3 className="serif">Today</h3>
        {store.todayBookings.map((booking) => {
          const session = store.sessions.find((s) => s.id === booking.sessionId)
          if (!session) return null
          return (
            <button key={booking.id} className="today-row" onClick={() => store.requestCancel(booking.id)}>
              <span>{formatTimeInZone(session.startsAt, club.timezone)}</span>
              <span>{session.kind === 'class' ? 'Reformer Pilates' : session.kind === 'thermal' ? 'Contrast Therapy' : session.title}</span>
              <span>›</span>
            </button>
          )
        })}
      </section>
    </div>
  )
}

function BookScreen() {
  const store = useStore()
  const club = store.clubs.find((c) => c.id === store.selectedClubId) ?? store.homeClub
  const sessions = store.sessions.filter((s) => {
    if (s.clubId !== club.id) return false
    if (!s.startsAt.startsWith(store.selectedDay)) return false
    if (store.bookFilter !== 'all' && s.kind !== store.bookFilter) return false
    return true
  })

  return (
    <div data-testid="screen-book">
      <h1 className="serif screen-title">Book</h1>
      <p className="micro">{club.name}</p>
      <div className="day-strip">
        {DEMO_WEEK.map((day) => {
          const label = formatDayLabel(day)
          return (
            <button
              key={day}
              className={`day ${store.selectedDay === day ? 'selected' : ''}`}
              onClick={() => store.setSelectedDay(day)}
              data-testid={`day-${label.day}`}
            >
              {label.dow}
              <strong>{label.day}</strong>
            </button>
          )
        })}
      </div>
      <div className="filters">
        {FILTERS.map((f) => (
          <button key={f.id} className={`pill ${store.bookFilter === f.id ? 'active' : ''}`} onClick={() => store.setBookFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      {sessions.map((session) => {
        const reserved = store.bookings.some((b) => b.sessionId === session.id && b.status === 'confirmed')
        const waitlisted = store.bookings.some((b) => b.sessionId === session.id && b.status === 'waitlisted')
        return (
          <article key={session.id} className="card session-card" data-testid={`session-${session.kind}`}>
            <img className="thumb" src={session.image} alt="" />
            <div>
              <h3>{session.title}</h3>
              <p>{session.subtitle}</p>
            </div>
            {reserved || store.reservedFlashId === session.id ? (
              <button className="reserve done" aria-label="Reserved">
                <IconCheck />
              </button>
            ) : (
              <button className="reserve" onClick={() => store.selectSession(session.id)} data-testid={`reserve-${session.kind}`}>
                {waitlisted ? 'Waitlisted' : 'Reserve'}
              </button>
            )}
          </article>
        )
      })}
    </div>
  )
}

function PassportScreen() {
  const store = useStore()
  const club = store.clubs.find((c) => c.id === store.selectedClubId) ?? store.clubs[1]
  const trip = store.trips.find((t) => t.destinationClubId === club.id && t.status !== 'cancelled')
  const remaining = store.remainingForClub(club.id)
  const travelling = Boolean(trip)

  return (
    <div data-testid="screen-passport">
      <div className="passport-head">
        <div>
          <div className="micro">Global Passport & Travelling Mode</div>
          <h1 className="serif screen-title">Global Passport</h1>
        </div>
        <button className="icon-btn" onClick={() => store.openOverlay('profile')} aria-label="Profile and trips">
          ☰
        </button>
      </div>
      <div className="city-row">
        {store.clubs.map((c) => (
          <button
            key={c.id}
            className={`pill ${store.selectedClubId === c.id ? 'active' : ''}`}
            onClick={() => store.setSelectedClub(c.id)}
            data-testid={`city-${c.slug}`}
          >
            {c.shortCity}
          </button>
        ))}
      </div>
      {trip ? (
        <article className="card trip-card">
          <img src={club.heroImage} alt="" />
          <div>
            <h3 className="serif">Travelling to {club.shortCity}</h3>
            <p>
              {club.shortCity} · {formatTripRange(trip.startsOn, trip.endsOn)}
            </p>
            <p className="micro">{formatTripRange(trip.startsOn, trip.endsOn)}</p>
          </div>
        </article>
      ) : (
        <article className="card trip-card">
          <img src={club.heroImage} alt="" />
          <div>
            <h3 className="serif">{club.name}</h3>
            <p>No trip planned for these dates.</p>
            <button className="reserve" onClick={() => store.openOverlay('tripNew')} data-testid="new-trip">
              Plan a trip
            </button>
          </div>
        </article>
      )}
      {trip && (
        <div className="ticks">
          <div className="tick">
            <span className="tick-mark">{trip.visitorLocker ? '✓' : ''}</span>
            Visitor Locker Reserved
          </div>
          <div className="tick">
            <span className="tick-mark">{trip.kitRequested ? '✓' : ''}</span>
            Kit Size {trip.kitSize} Laundered & Ready
          </div>
        </div>
      )}
      <p className="micro">
        {remaining === null ? 'Unlimited reciprocal visits' : `${remaining} reciprocal visits remaining this year`}
      </p>
      <section className="brass-card club-pass">
        <h3>{club.name}</h3>
        <div className="sub">Member Club & Workspace</div>
        <div className="outline-row">
          <button
            className="outline-btn"
            data-testid="book-club-visit"
            onClick={() => {
              store.setBookFilter('class')
              store.setTab('book')
            }}
          >
            Book Club Visit
          </button>
          <button
            className="outline-btn"
            data-testid="book-focus-booth"
            onClick={() => {
              store.setBookFilter('focus_booth')
              store.setTab('book')
            }}
          >
            Book Focus Booth
          </button>
        </div>
        <span style={{ position: 'absolute', right: 16, top: 16 }}>
          <IconTemple />
        </span>
      </section>
      {travelling && (
        <button className="brass-card digital-key" onClick={() => store.tapUnlock('club_door')} data-testid="digital-key">
          <IconGlobe />
          <div className="grow">
            <strong>DIGITAL KEY</strong>
            <span>GLOBAL PASSPORT</span>
          </div>
          <IconNfc />
        </button>
      )}
      {trip && (
        <button className="secondary" style={{ width: '100%', marginTop: 12 }} onClick={() => store.cancelTrip(trip.id)} data-testid="cancel-trip">
          Cancel trip
        </button>
      )}
    </div>
  )
}

function HotelsScreen() {
  const store = useStore()
  const stay = store.stays.find((s) => s.status !== 'cancelled' && s.status !== 'checked_out')
  const discount = hotelDiscountPct(store.member.tierCode)
  const foundingLeft = Math.max(0, TIERS[store.member.tierCode].foundingNightsPerYear - store.stays.reduce((n, s) => n + s.foundingNightsUsed, 0))

  return (
    <div data-testid="screen-hotels">
      <div className="wordmark">
        SOLARA
        <span className="wordmark-sub">HOTELS</span>
        <div className="hotels-rule" />
      </div>
      <div className="micro" style={{ margin: '16px 0 8px' }}>
        Your Stay
      </div>
      {store.hotels.map((hotel) => (
        <button key={hotel.id} className="card hotel-card" onClick={() => store.selectHotel(hotel.id)} data-testid={`hotel-${hotel.slug}`}>
          <img src={hotel.heroImage} alt="" />
          <div>
            <div className="micro">SOLARA</div>
            <h3 className="serif">{hotel.shortName}</h3>
            <span className="badge">
              {hotel.id === 'hotel-comporta'
                ? `${Math.max(foundingLeft, 2)} Founding Nights Available`
                : `Member Rate · ${discount}% Off`}
            </span>
          </div>
          <span>›</span>
        </button>
      ))}
      <section className="card suite-key">
        <span style={{ color: 'var(--brass)' }}>⌘</span>
        <div className="grow">
          <strong>Mobile Suite Key</strong>
          <div style={{ color: 'var(--ink-soft)', fontSize: 13 }}>
            {stay?.mobileKeyActive ? 'Check-in complete' : stay?.suiteReady === false ? 'Waiting for housekeeping' : 'Check in to wake the key'}
          </div>
        </div>
        <button
          className={`toggle ${stay?.mobileKeyActive ? 'on' : ''}`}
          onClick={() => store.toggleSuiteKey()}
          aria-label="Mobile suite key"
          data-testid="suite-key-toggle"
        >
          <i />
        </button>
      </section>
      <div className="micro">Pre-arrival preferences</div>
      <PreferenceRow label={`Circadian Lighting · ${store.preferences.circadianLighting}`} />
      <PreferenceRow label={`Pillow · ${store.preferences.pillow}`} />
      <PreferenceRow label={`First-Morning Massage · ${store.preferences.firstMorningMassageTime}`} />
      <PreferenceRow label={`Café Breakfast · ${store.preferences.cafeBreakfastTime}`} />
      <button className="secondary" style={{ width: '100%', marginTop: 12 }} onClick={() => store.openOverlay('cafe')} data-testid="hotel-cafe">
        Order café breakfast
      </button>
    </div>
  )
}

function PreferenceRow({ label }: { label: string }) {
  const store = useStore()
  return (
    <button className="pref-row" onClick={() => store.openOverlay('preferences')}>
      <span>◦</span>
      <span>{label}</span>
      <span>›</span>
    </button>
  )
}

function Overlay() {
  const store = useStore()
  return (
    <div className="sheet-backdrop" onClick={() => store.closeOverlay()}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} data-testid={`overlay-${store.overlay}`}>
        {store.overlay === 'nfc' && <NfcSheet />}
        {store.overlay === 'session' && <SessionSheet />}
        {store.overlay === 'waiver' && <WaiverSheet />}
        {store.overlay === 'cafe' && <CafeSheet />}
        {store.overlay === 'cafeCart' && <CafeCartSheet />}
        {store.overlay === 'cafeStatus' && <CafeStatusSheet />}
        {store.overlay === 'tripNew' && <TripSheet />}
        {store.overlay === 'hotel' && <HotelSheet />}
        {store.overlay === 'preferences' && <PreferencesSheet />}
        {store.overlay === 'profile' && <ProfileSheet />}
        {store.overlay === 'demo' && <DemoSheet />}
        {store.overlay === 'concierge' && <ConciergeSheet />}
        {store.overlay === 'lostPhone' && <LostPhoneSheet />}
        {store.overlay === 'cancelBooking' && <CancelSheet />}
      </div>
    </div>
  )
}

function NfcSheet() {
  const store = useStore()
  return (
    <>
      <h2 className="serif">Tap to Unlock</h2>
      <p>{store.nfcBusy ? 'Holding the pass to the reader…' : store.nfcMessage}</p>
      {store.demo.offline && <p>Offline mode is on. The cached pass still opens the door.</p>}
      <div className="sheet-actions">
        <button className="secondary" onClick={() => store.tapUnlock('locker')}>Unlock locker</button>
        <button className="secondary" onClick={() => store.tapUnlock('suite')}>Unlock suite</button>
        <button className="primary" onClick={() => store.closeOverlay()}>Done</button>
      </div>
    </>
  )
}

function SessionSheet() {
  const store = useStore()
  const session = store.sessions.find((s) => s.id === store.selectedSessionId)
  const [message, setMessage] = useState<string | null>(null)
  const hold = store.bookings.find((b) => b.id === store.holdBookingId)
  if (!session) return null
  const club = store.clubs.find((c) => c.id === session.clubId)!
  const alternatives = nearbyAlternativeTimes(session.startsAt)

  return (
    <>
      <h2 className="serif">{session.title}</h2>
      <p>
        {formatTimeInZone(session.startsAt, club.timezone)} · {session.room} · {session.creditCost} credit
      </p>
      <p>{store.policyCopy}</p>
      {hold && <p>Holding this place while you confirm.</p>}
      {message && <p>{message}</p>}
      {message?.includes('visitor cap') && (
        <p>
          Nearby times: {alternatives.map((iso) => formatTimeInZone(iso, club.timezone)).join(' · ')}
        </p>
      )}
      <div className="sheet-actions">
        {!hold && (
          <button
            className="primary"
            data-testid="confirm-reserve"
            onClick={async () => {
              const result = await store.beginHold(session.id)
              if (!result.ok && result.message === 'full') setMessage('This session is full.')
              else if (!result.ok) setMessage(result.message ?? 'Unable to reserve.')
            }}
          >
            Hold and review
          </button>
        )}
        {hold && (
          <button className="primary" data-testid="confirm-hold" onClick={() => store.confirmHold()}>
            Confirm reservation
          </button>
        )}
        {message === 'This session is full.' && (
          <button className="secondary" data-testid="join-waitlist" onClick={() => store.joinWaitlist(session.id)}>
            Join Waitlist
          </button>
        )}
        <button className="secondary" onClick={() => store.closeOverlay()}>Close</button>
      </div>
    </>
  )
}

function WaiverSheet() {
  const store = useStore()
  return (
    <>
      <h2 className="serif">Contrast therapy waiver</h2>
      <p>First use of the thermal circuit asks for a short health acknowledgement. It is stored on your profile and kept apart from membership records.</p>
      <div className="sheet-actions">
        <button className="primary" data-testid="sign-waiver" onClick={() => store.signWaiver()}>
          I understand and wish to continue
        </button>
        <button className="secondary" onClick={() => store.closeOverlay()}>Not now</button>
      </div>
    </>
  )
}

function CafeSheet() {
  const store = useStore()
  const clubId = store.travelling ? store.selectedClubId : store.member.homeClubId
  const menu = store.cafeMenu.filter((item) => item.clubId === clubId)
  const [mods, setMods] = useState<Record<string, string[]>>({})
  return (
    <>
      <h2 className="serif">SOLARA Café</h2>
      <img className="cafe-hero" src="/images/cafe.jpg" alt="" />
      <p>Dietary note on file: {store.member.dietaryNotes}</p>
      {menu.map((item) => (
        <div className="menu-item" key={item.id}>
          <div>
            <strong>{item.name}</strong>
            <div style={{ color: 'var(--ink-soft)', fontSize: 13 }}>{item.description}</div>
            {item.modifiers.map((mod) => (
              <label key={mod.id} style={{ display: 'block', fontSize: 12, marginTop: 4 }}>
                <input
                  type="checkbox"
                  checked={mods[item.id]?.includes(mod.id) ?? false}
                  onChange={(e) => {
                    setMods((prev) => {
                      const current = new Set(prev[item.id] ?? [])
                      if (e.target.checked) current.add(mod.id)
                      else current.delete(mod.id)
                      return { ...prev, [item.id]: [...current] }
                    })
                  }}
                />{' '}
                {mod.name}
              </label>
            ))}
          </div>
          <button className="reserve" data-testid={`add-${item.name}`} onClick={() => store.addToCart(item.id, mods[item.id] ?? [])}>
            Add
          </button>
        </div>
      ))}
      <div className="sheet-actions">
        <button className="primary" data-testid="open-bag" onClick={() => store.openOverlay('cafeCart')}>
          Bag · {store.cart.length}
        </button>
      </div>
    </>
  )
}

function CafeCartSheet() {
  const store = useStore()
  const [fulfilAt, setFulfilAt] = useState('08:30')
  return (
    <>
      <h2 className="serif">Your bag</h2>
      {store.cart.length === 0 && <p>The bag is empty.</p>}
      {store.cart.map((line, i) => {
        const item = store.cafeMenu.find((m) => m.id === line.itemId)
        return (
          <p key={`${line.itemId}-${i}`}>
            {item?.name} · €{item?.price}
          </p>
        )
      })}
      <label className="field">
        Pickup time
        <select value={fulfilAt} onChange={(e) => setFulfilAt(e.target.value)} data-testid="pickup-time">
          <option>08:30</option>
          <option>09:00</option>
          <option>12:30</option>
        </select>
      </label>
      <div className="sheet-actions">
        <button className="primary" data-testid="place-order" onClick={() => store.placeCafeOrder(fulfilAt)} disabled={store.cart.length === 0}>
          Place order from member account
        </button>
      </div>
    </>
  )
}

function CafeStatusSheet() {
  const store = useStore()
  return (
    <>
      <h2 className="serif">Order received</h2>
      <p>Pickup at {store.lastOrder?.fulfilAt}. The café will have it ready without a queue.</p>
      <div className="sheet-actions">
        <button className="primary" onClick={() => store.closeOverlay()}>Done</button>
      </div>
    </>
  )
}

function TripSheet() {
  const store = useStore()
  const [clubId, setClubId] = useState(store.selectedClubId === store.member.homeClubId ? 'club-lisbon' : store.selectedClubId)
  const [startsOn, setStartsOn] = useState('2026-05-12')
  const [endsOn, setEndsOn] = useState('2026-05-18')
  const [locker, setLocker] = useState(true)
  const [kit, setKit] = useState(true)
  const [kitSize, setKitSize] = useState<KitSize>(store.member.kitSize)
  return (
    <>
      <h2 className="serif">Plan a trip</h2>
      <label className="field">
        Club
        <select value={clubId} onChange={(e) => setClubId(e.target.value)}>
          {store.clubs.filter((c) => c.id !== store.member.homeClubId).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label className="field">Arrive<input type="date" value={startsOn} onChange={(e) => setStartsOn(e.target.value)} /></label>
      <label className="field">Depart<input type="date" value={endsOn} onChange={(e) => setEndsOn(e.target.value)} /></label>
      <label><input type="checkbox" checked={locker} onChange={(e) => setLocker(e.target.checked)} /> Visitor locker</label>
      <label><input type="checkbox" checked={kit} onChange={(e) => setKit(e.target.checked)} /> Laundered kit</label>
      <label className="field">
        Kit size
        <select value={kitSize} onChange={(e) => setKitSize(e.target.value as KitSize)}>
          {['XS', 'S', 'M', 'L', 'XL'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <div className="sheet-actions">
        <button className="primary" data-testid="save-trip" onClick={() => store.createTrip(clubId, startsOn, endsOn, locker, kit, kitSize)}>
          Send to concierge
        </button>
      </div>
    </>
  )
}

function HotelSheet() {
  const store = useStore()
  const hotel = store.hotels.find((h) => h.id === store.selectedHotelId)
  const [checkIn, setCheckIn] = useState('2026-05-20')
  const [checkOut, setCheckOut] = useState('2026-05-23')
  const [useFounding, setUseFounding] = useState(false)
  const used = store.stays.reduce((n, s) => n + s.foundingNightsUsed, 0)
  const quote = useMemo(() => {
    if (!hotel) return null
    return quoteStay({
      tier: store.member.tierCode,
      baseRate: hotel.baseRate,
      checkIn,
      checkOut,
      useFoundingNights: useFounding,
      foundingNightsUsedThisYear: used,
    })
  }, [hotel, store.member.tierCode, checkIn, checkOut, useFounding, used])
  const founding = hotel
    ? foundingNightsEligible({ tier: store.member.tierCode, checkIn, checkOut, foundingNightsUsedThisYear: used })
    : null
  if (!hotel || !quote) return null
  return (
    <>
      <h2 className="serif">{hotel.name}</h2>
      <p>Direct member booking. No comparison with other travel sites.</p>
      <label className="field">Check in<input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} data-testid="check-in" /></label>
      <label className="field">Check out<input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} data-testid="check-out" /></label>
      <p>
        {quote.nights} nights · member rate {quote.discountPct}% off · €{quote.nightlyMemberRate} / night
      </p>
      {founding?.eligible ? (
        <label>
          <input type="checkbox" checked={useFounding} onChange={(e) => setUseFounding(e.target.checked)} data-testid="use-founding" /> Use {founding.nights} founding night{founding.nights === 1 ? '' : 's'}
        </label>
      ) : (
        <p>{founding?.reason}</p>
      )}
      <p>Total €{quote.total}</p>
      <div className="sheet-actions">
        <button className="primary" data-testid="book-stay" onClick={() => store.bookHotel(hotel.id, checkIn, checkOut, useFounding)}>
          Reserve stay
        </button>
      </div>
    </>
  )
}

function PreferencesSheet() {
  const store = useStore()
  const [prefs, setPrefs] = useState(store.preferences)
  return (
    <>
      <h2 className="serif">Pre-arrival preferences</h2>
      <label className="field">Circadian lighting
        <select value={prefs.circadianLighting} onChange={(e) => setPrefs({ ...prefs, circadianLighting: e.target.value })}>
          <option>Warm</option><option>Soft daylight</option><option>Dim</option>
        </select>
      </label>
      <label className="field">Pillow
        <select value={prefs.pillow} onChange={(e) => setPrefs({ ...prefs, pillow: e.target.value })}>
          <option>Firm</option><option>Soft</option>
        </select>
      </label>
      <label className="field">First-morning massage
        <select value={prefs.firstMorningMassageTime} onChange={(e) => setPrefs({ ...prefs, firstMorningMassageTime: e.target.value })}>
          <option>07:30</option><option>08:00</option><option>09:00</option>
        </select>
      </label>
      <label className="field">Café breakfast
        <select value={prefs.cafeBreakfastTime} onChange={(e) => setPrefs({ ...prefs, cafeBreakfastTime: e.target.value })}>
          <option>08:30</option><option>09:00</option>
        </select>
      </label>
      <div className="sheet-actions">
        <button className="primary" data-testid="save-prefs" onClick={() => store.savePreferences(prefs)}>Save</button>
      </div>
    </>
  )
}

function ProfileSheet() {
  const store = useStore()
  return (
    <>
      <h2 className="serif">{store.member.fullName}</h2>
      <p>{TIERS[store.member.tierCode].name}</p>
      <p>Home club · {store.homeClub.name}</p>
      <p>Kit size {store.member.kitSize}</p>
      <div className="sheet-actions">
        <button className="primary" onClick={() => store.openOverlay('tripNew')}>New trip</button>
        <button className="secondary" onClick={() => store.openOverlay('lostPhone')}>Lost phone</button>
        <button className="secondary" onClick={() => store.openOverlay('concierge')}>Contact concierge</button>
      </div>
    </>
  )
}

function ConciergeSheet() {
  const store = useStore()
  return (
    <>
      <h2 className="serif">Concierge</h2>
      <p>Your membership key is resting. Write to concierge and we will restore access without a fuss.</p>
      <p>solara.concierge@club · +971 4 000 0000</p>
      <div className="sheet-actions">
        <button className="primary" onClick={() => store.closeOverlay()}>Close</button>
      </div>
    </>
  )
}

function LostPhoneSheet() {
  const store = useStore()
  return (
    <>
      <h2 className="serif">Lost phone</h2>
      <p>Revoke every key on the missing device, then reissue to this phone.</p>
      <div className="sheet-actions">
        <button className="secondary" data-testid="revoke-keys" onClick={() => store.revokeLostPhone()}>Revoke keys</button>
        <button className="primary" data-testid="reissue-keys" onClick={() => store.reissuePhone()}>Reissue to this phone</button>
      </div>
    </>
  )
}

function CancelSheet() {
  const store = useStore()
  return (
    <>
      <h2 className="serif">Release this booking?</h2>
      <p>{store.policyCopy}</p>
      <div className="sheet-actions">
        <button className="primary" data-testid="confirm-cancel" onClick={() => store.confirmCancel()}>Cancel booking</button>
        <button className="secondary" onClick={() => store.closeOverlay()}>Keep it</button>
      </div>
    </>
  )
}

function DemoControls() {
  const store = useStore()
  return (
    <div data-testid="demo-controls">
      <p className="micro">Demo controls</p>
      <label className="field">Membership tier
        <select value={store.member.tierCode} onChange={(e) => store.setTier(e.target.value as 'home_passport' | 'founding_global')} data-testid="demo-tier">
          <option value="home_passport">Tier 1 · Home + Passport</option>
          <option value="founding_global">Tier 2 · Founding Global</option>
        </select>
      </label>
      <label className="field">Occupancy
        <select
          value={store.demo.occupancyOverride ?? 'quiet'}
          onChange={(e) => store.setOccupancyOverride(e.target.value as 'quiet' | 'moderate' | 'busy')}
          data-testid="demo-occupancy"
        >
          <option value="quiet">Quiet</option>
          <option value="moderate">Moderate</option>
          <option value="busy">Busy</option>
        </select>
      </label>
      <label className="field">Membership status
        <select value={store.member.status} onChange={(e) => store.setMembershipStatus(e.target.value as 'active' | 'frozen' | 'lapsed')} data-testid="demo-status">
          <option value="active">Active</option>
          <option value="frozen">Frozen</option>
          <option value="lapsed">Lapsed</option>
        </select>
      </label>
      <label><input type="checkbox" checked={store.demo.offline} onChange={(e) => store.setOffline(e.target.checked)} data-testid="demo-offline" /> Offline door mode</label>
      <label><input type="checkbox" checked={store.demo.suiteReady} onChange={(e) => store.setSuiteReady(e.target.checked)} data-testid="demo-suite" /> Suite housekeeping ready</label>
      <label><input type="checkbox" checked={store.travelling} onChange={(e) => store.setTravelling(e.target.checked)} data-testid="demo-travel" /> Travelling now</label>
      <label><input type="checkbox" checked={store.demo.visitorCap} onChange={(e) => store.setVisitorCap(e.target.checked)} /> Visitor cap</label>
      <label><input type="checkbox" checked={store.demo.fullClass} onChange={(e) => store.setFullClass(e.target.checked)} data-testid="demo-full" /> Full class</label>
      <div className="sheet-actions">
        <button className="secondary" onClick={() => store.resetDemo()} data-testid="demo-reset">Reset seed data</button>
      </div>
    </div>
  )
}

function DemoSheet() {
  return <DemoControls />
}

function DemoPanel() {
  return (
    <aside className="side-panel">
      <h2 className="serif" style={{ marginTop: 0 }}>SOLARA preview</h2>
      <p style={{ color: 'var(--ink-soft)', fontSize: 14 }}>Click through the four tabs. Use these controls to show every Phase 1 edge case.</p>
      <DemoControls />
    </aside>
  )
}
