import { toISODate } from '@/utils/format'
import type { WorkoutHistoryEntry } from '@/types'

export function calculateStreak(history: WorkoutHistoryEntry[]): number {
  if (history.length === 0) return 0
  let streak = 0
  const sorted = [...history].sort((a, b) => b.date.localeCompare(a.date))
  const today = toISODate()
  let checkDate = today

  for (const entry of sorted) {
    if (entry.date === checkDate) {
      streak++
      const d = new Date(checkDate)
      d.setDate(d.getDate() - 1)
      checkDate = toISODate(d)
    } else if (entry.date < checkDate) {
      break
    }
  }
  return streak
}

export function calculateLongestStreak(history: WorkoutHistoryEntry[]): number {
  if (history.length === 0) return 0
  const dates = [...new Set(history.map((h) => h.date))].sort()
  let max = 1
  let current = 1

  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1])
    const curr = new Date(dates[i])
    const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
    if (diff === 1) {
      current++
      max = Math.max(max, current)
    } else {
      current = 1
    }
  }
  return max
}

export function getWeeklyWorkoutCount(history: WorkoutHistoryEntry[], referenceDate = new Date()): number {
  const start = new Date(referenceDate)
  start.setDate(start.getDate() - start.getDay() + 1)
  const startStr = toISODate(start)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  const endStr = toISODate(end)
  return history.filter((h) => h.date >= startStr && h.date <= endStr).length
}

export function getMonthlyWorkoutCount(history: WorkoutHistoryEntry[], referenceDate = new Date()): number {
  const month = referenceDate.toISOString().slice(0, 7)
  return history.filter((h) => h.date.startsWith(month)).length
}
