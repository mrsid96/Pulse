import type { LeaderboardEntry, LeaderboardPeriod } from '@/types/social'
import type { UserProfile } from '@/types'
import type { UserStats } from '@/types/gamification'
import type { WorkoutHistoryEntry } from '@/types'
import { getWeeklyWorkoutCount, getMonthlyWorkoutCount, calculateStreak } from '@/services/gamification/streak'

export function buildLeaderboard(
  userIds: string[],
  profiles: Map<string, UserProfile>,
  statsMap: Map<string, UserStats>,
  historyMap: Map<string, WorkoutHistoryEntry[]>,
  period: LeaderboardPeriod,
  currentUserId: string,
): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = userIds.map((userId) => {
    const profile = profiles.get(userId)
    const stats = statsMap.get(userId)
    const history = historyMap.get(userId) || []

    let workouts = stats?.totalWorkouts || history.length
    if (period === 'weekly') workouts = getWeeklyWorkoutCount(history)
    else if (period === 'monthly') workouts = getMonthlyWorkoutCount(history)

    const streak = stats?.currentStreak ?? calculateStreak(history)

    return {
      userId,
      name: profile?.name || 'User',
      username: profile?.username || '',
      photoURL: profile?.photoURL || null,
      xp: stats?.xp || 0,
      workouts,
      streak,
      rank: 0,
    }
  })

  entries.sort((a, b) => {
    if (b.xp !== a.xp) return b.xp - a.xp
    if (b.workouts !== a.workouts) return b.workouts - a.workouts
    return b.streak - a.streak
  })

  entries.forEach((e, i) => { e.rank = i + 1 })

  if (!entries.some((e) => e.userId === currentUserId)) {
    const profile = profiles.get(currentUserId)
    const stats = statsMap.get(currentUserId)
    const history = historyMap.get(currentUserId) || []
    entries.push({
      userId: currentUserId,
      name: profile?.name || 'You',
      username: profile?.username || '',
      photoURL: profile?.photoURL || null,
      xp: stats?.xp || 0,
      workouts: stats?.totalWorkouts || history.length,
      streak: stats?.currentStreak ?? calculateStreak(history),
      rank: entries.length + 1,
    })
  }

  return entries
}
