import type {
  AccessPass,
  CafeMenuItem,
  CafeOrder,
  CafeOrderInput,
  DateRange,
  HotelStay,
  MemberPreferences,
  Money,
  OccupancyReading,
  PaymentResult,
  Rate,
  ReservationInput,
  RoomOffer,
  UnlockResult,
  UnlockTarget,
} from '../domain/types'

export interface AccessKeyAdapter {
  listPasses(memberId: string): Promise<AccessPass[]>
  provisionToWallet(passId: string, platform: 'apple' | 'google'): Promise<{ added: boolean }>
  unlock(passId: string, target: UnlockTarget): Promise<UnlockResult>
  revoke(passId: string, reason: 'lapse' | 'lost' | 'checkout' | 'trip_cancelled'): Promise<void>
  reissue(memberId: string, deviceId: string): Promise<AccessPass[]>
}

export interface PmsAdapter {
  searchAvailability(propertyId: string, range: DateRange, guests: number): Promise<RoomOffer[]>
  getRates(propertyId: string, range: DateRange): Promise<Rate[]>
  createReservation(input: ReservationInput): Promise<HotelStay>
  cancelReservation(stayId: string): Promise<void>
  mobileCheckIn(stayId: string): Promise<{ suiteReady: boolean; suiteNumber?: string }>
  pushPreferences(stayId: string, prefs: MemberPreferences): Promise<void>
}

export interface PosAdapter {
  getMenu(clubId: string): Promise<CafeMenuItem[]>
  placeOrder(order: CafeOrderInput): Promise<CafeOrder>
  getOrderStatus(orderId: string): Promise<CafeOrder['status']>
}

export interface PaymentAdapter {
  chargeMemberAccount(memberId: string, amount: Money, ref: string): Promise<PaymentResult>
  payWithWallet(amount: Money, ref: string): Promise<PaymentResult>
  refund(paymentId: string): Promise<PaymentResult>
}

export interface OccupancyAdapter {
  reading(clubId: string): Promise<OccupancyReading>
}

export interface IntegrationLogEntry {
  at: string
  adapter: string
  method: string
  detail: string
}
