import { format, parseISO, differenceInDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'
import type { UnitSystem } from '@/types'

export function formatDate(date: string | Date, pattern = 'MMM d, yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, pattern)
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

export function formatWeight(weight: number, unit: UnitSystem): string {
  return unit === 'metric' ? `${weight} kg` : `${(weight * 2.205).toFixed(1)} lbs`
}

export function formatHeight(height: number, unit: UnitSystem): string {
  if (unit === 'metric') return `${height} cm`
  const totalInches = height / 2.54
  const feet = Math.floor(totalInches / 12)
  const inches = Math.round(totalInches % 12)
  return `${feet}'${inches}"`
}

export function getDaysRemaining(endDate: string): number {
  return Math.max(0, differenceInDays(parseISO(endDate), new Date()))
}

export function getWeekDates(date: Date = new Date()): Date[] {
  const start = startOfWeek(date, { weekStartsOn: 1 })
  const end = endOfWeek(date, { weekStartsOn: 1 })
  return eachDayOfInterval({ start, end })
}

export function toISODate(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd')
}

export function capitalize(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}
