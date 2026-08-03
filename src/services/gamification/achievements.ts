import type { WorkoutHistoryEntry, UserAchievement, Achievement } from '@/types'
import type { UserStats, PersonalRecords } from '@/types/gamification'
import { ACHIEVEMENTS } from '@/constants'
import { calculateLongestStreak } from './streak'

export interface AchievementCheckContext {
  history: WorkoutHistoryEntry[]
  unlockedIds: Set<string>
  friendCount: number
  challengesWon: number
  challengesCompleted: number
  isTopOfLeaderboard: boolean
  monthlyWin: boolean
}

export function computeStats(history: WorkoutHistoryEntry[]): Pick<UserStats, 'totalWorkouts' | 'totalCalories' | 'totalMinutes' | 'longestStreak' | 'personalRecords'> {
  const totalWorkouts = history.length
  const totalCalories = history.reduce((s, h) => s + h.calories, 0)
  const totalMinutes = history.reduce((s, h) => s + h.duration, 0)
  const longestStreak = calculateLongestStreak(history)

  const personalRecords: PersonalRecords = {
    longestWorkout: history.reduce((max, h) => Math.max(max, h.duration), 0),
    fastestWorkout: history.length > 0 ? Math.min(...history.map((h) => h.duration)) : 0,
    longestStreak,
    mostCalories: history.reduce((max, h) => Math.max(max, h.calories), 0),
    bestWeekWorkouts: computeBestWeek(history),
    mostMinutes: history.reduce((max, h) => Math.max(max, h.duration), 0),
  }

  return { totalWorkouts, totalCalories, totalMinutes, longestStreak, personalRecords }
}

function computeBestWeek(history: WorkoutHistoryEntry[]): number {
  const weekCounts = new Map<string, number>()
  for (const h of history) {
    const d = new Date(h.date)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(d.setDate(diff))
    const key = monday.toISOString().slice(0, 10)
    weekCounts.set(key, (weekCounts.get(key) || 0) + 1)
  }
  return Math.max(0, ...weekCounts.values())
}

export function checkNewAchievements(ctx: AchievementCheckContext): Achievement[] {
  const totalWorkouts = ctx.history.length
  const totalExercises = ctx.history.reduce((s, h) => s + h.exercisesCompleted, 0)
  const totalCalories = ctx.history.reduce((s, h) => s + h.calories, 0)
  const longestStreak = calculateLongestStreak(ctx.history)

  const newlyEarned: Achievement[] = []

  for (const achievement of ACHIEVEMENTS) {
    if (ctx.unlockedIds.has(achievement.id)) continue

    let earned = false
    switch (achievement.type) {
      case 'first':
      case 'workouts':
        earned = totalWorkouts >= achievement.requirement
        break
      case 'streak':
        earned = longestStreak >= achievement.requirement
        break
      case 'exercises':
        earned = totalExercises >= achievement.requirement
        break
      case 'calories':
        earned = totalCalories >= achievement.requirement
        break
      case 'social':
        if (achievement.id === 'first_friend') earned = ctx.friendCount >= 1
        else if (achievement.id === 'seven_friends') earned = ctx.friendCount >= 7
        break
      case 'challenge':
        if (achievement.id === 'first_challenge') earned = ctx.challengesCompleted >= 1
        break
      case 'leaderboard':
        if (achievement.id === 'top_leaderboard') earned = ctx.isTopOfLeaderboard
        else if (achievement.id === 'first_monthly_win') earned = ctx.monthlyWin
        break
    }

    if (earned) newlyEarned.push(achievement)
  }

  return newlyEarned
}

export function createUserAchievement(userId: string, achievementId: string): UserAchievement {
  return {
    id: `${userId}_${achievementId}`,
    userId,
    achievementId,
    unlockedAt: new Date().toISOString(),
  }
}
