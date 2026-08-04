import type { WorkoutHistoryEntry, WorkoutDay } from '@/types'
import type { MonthlySummary } from '@/types/gamification'
import { toISODate } from '@/utils/format'
import { calculateLongestStreak } from './streak'

export function generateMonthlySummary(
  history: WorkoutHistoryEntry[],
  xp: number,
  achievementCount: number,
  scheduledDays: WorkoutDay[],
  month?: string,
): MonthlySummary {
  const targetMonth = month || new Date().toISOString().slice(0, 7)
  const monthHistory = history.filter((h) => h.date.startsWith(targetMonth))
  const workoutCount = monthHistory.length
  const calories = monthHistory.reduce((s, h) => s + h.calories, 0)
  const hours = Math.round(monthHistory.reduce((s, h) => s + h.duration, 0) / 60 * 10) / 10
  const longestStreak = calculateLongestStreak(monthHistory)

  const monthDays = scheduledDays.filter((d) => d.date.startsWith(targetMonth) && d.status !== 'rest')
  const completedScheduled = monthDays.filter((d) => d.status === 'completed').length
  const consistency = monthDays.length > 0 ? Math.round((completedScheduled / monthDays.length) * 100) : 0

  return {
    month: targetMonth,
    workoutCount,
    calories,
    hours,
    xp,
    achievements: achievementCount,
    longestStreak,
    consistency,
  }
}

export function getHeatmapData(
  history: WorkoutHistoryEntry[],
  scheduledDays: WorkoutDay[],
  weeks = 12,
): { date: string; status: 'completed' | 'missed' | 'rest' | 'future' }[] {
  const today = toISODate()
  const result: { date: string; status: 'completed' | 'missed' | 'rest' | 'future' }[] = []
  const completedDates = new Set(history.map((h) => h.date))
  const restDates = new Set(scheduledDays.filter((d) => d.status === 'rest').map((d) => d.date))
  const scheduledDates = new Set(scheduledDays.map((d) => d.date))

  const start = new Date()
  start.setDate(start.getDate() - weeks * 7)

  for (let d = new Date(start); d <= new Date(); d.setDate(d.getDate() + 1)) {
    const dateStr = toISODate(d)
    if (dateStr > today) {
      result.push({ date: dateStr, status: 'future' })
    } else if (completedDates.has(dateStr)) {
      result.push({ date: dateStr, status: 'completed' })
    } else if (restDates.has(dateStr)) {
      result.push({ date: dateStr, status: 'rest' })
    } else if (scheduledDates.has(dateStr)) {
      result.push({ date: dateStr, status: 'missed' })
    } else {
      result.push({ date: dateStr, status: 'missed' })
    }
  }

  return result
}
