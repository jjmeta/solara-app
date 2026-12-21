import type { OccupancyLevel } from './types'

export function occupancyLevel(membersInClub: number): OccupancyLevel {
  if (membersInClub <= 22) return 'quiet'
  if (membersInClub <= 40) return 'moderate'
  return 'busy'
}

export function occupancyLabel(level: OccupancyLevel): string {
  if (level === 'quiet') return 'Quiet'
  if (level === 'moderate') return 'Moderate'
  return 'Busy'
}

export function occupancyFill(level: OccupancyLevel): number {
  if (level === 'quiet') return 0.68
  if (level === 'moderate') return 0.8
  return 0.94
}

export function membersForLevel(level: OccupancyLevel): number {
  if (level === 'quiet') return 18
  if (level === 'moderate') return 31
  return 52
}
