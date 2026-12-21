export function IconHome({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6">
      <path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-8.5Z" />
    </svg>
  )
}
export function IconBook({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="4" y="5" width="16" height="15" rx="2" fill={active ? 'currentColor' : 'none'} />
      <path d="M8 3v4M16 3v4M4 10h16" stroke={active ? '#F5F1EA' : 'currentColor'} />
    </svg>
  )
}
export function IconPassport({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="8" fill={active ? 'currentColor' : 'none'} />
      <path d="M4 12h16M12 4c2.5 2.4 2.5 13.6 0 16M12 4c-2.5 2.4-2.5 13.6 0 16" stroke={active ? '#F5F1EA' : 'currentColor'} />
    </svg>
  )
}
export function IconHotels({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6">
      <path d="M4 20V8l8-4 8 4v12H4Z" />
      <path d="M9 20v-6h6v6" stroke={active ? '#F5F1EA' : 'currentColor'} />
    </svg>
  )
}
export function IconLeaf() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M5 19c8-1 13-8 14-14-7 1-13 6-14 14Z" />
      <path d="M8 16c2-3 5-6 9-8" />
    </svg>
  )
}
export function IconPulse() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 12h4l2-5 4 10 2-5h6" />
    </svg>
  )
}
export function IconCup() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9Z" />
      <path d="M16 10h2a2 2 0 0 1 0 4h-2M8 5c0 1 .5 1.5.5 2.5M12 5c0 1 .5 1.5.5 2.5" />
    </svg>
  )
}
export function IconBooth() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="6" y="4" width="12" height="16" rx="1.5" />
      <path d="M12 4v16M9 12h.01" />
    </svg>
  )
}
export function IconNfc() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 8.5c2.2 2.2 2.2 4.8 0 7" />
      <path d="M11 6.5c3.4 3.4 3.4 7.6 0 11" />
      <path d="M14 4.5c4.6 4.6 4.6 10.4 0 15" />
    </svg>
  )
}
export function IconGlobe() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="8" />
      <path d="M4 12h16M12 4c2.4 2.3 2.4 13.7 0 16M12 4c-2.4 2.3-2.4 13.7 0 16" />
    </svg>
  )
}
export function IconTemple() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 10h16L12 4 4 10ZM6 10v8M10 10v8M14 10v8M18 10v8M4 18h16" />
    </svg>
  )
}
export function IconCheck() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M5 12.5 10 17l9-10" />
    </svg>
  )
}
