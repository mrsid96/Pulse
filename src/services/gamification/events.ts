import type { WorkoutHistoryEntry } from '@/types'
import type { UserStats } from '@/types/gamification'
import { getUserStats, saveUserStats, defaultUserStats } from '@/services/firestore/users'
import { unlockAchievement, getUserAchievements } from '@/services/firestore'
import { awardXP, getLevelForXP } from '@/services/gamification/xp'
import { computeStats, checkNewAchievements, createUserAchievement } from '@/services/gamification/achievements'
import { calculateStreak } from '@/services/gamification/streak'
import { getFriendCount } from '@/services/firestore/friends'
import { getDailyMissions, saveDailyMissions, getWeeklyChallenge, saveWeeklyChallenge } from '@/services/firestore/missions'
import { createNotification } from '@/services/firestore/notifications'
import { toISODate } from '@/utils/format'

export interface WorkoutCompleteResult {
  xpEarned: number
  leveledUp: boolean
  newLevel: number
  newAchievements: string[]
}

export async function onWorkoutCompleted(
  userId: string,
  history: WorkoutHistoryEntry[],
): Promise<WorkoutCompleteResult> {
  let stats = await getUserStats(userId)
  if (!stats.userId) stats = defaultUserStats(userId)

  const computed = computeStats(history)
  const currentStreak = calculateStreak(history)

  const { newXP, newLevel } = awardXP(stats.xp, 'workout_completed')
  let totalXP = newXP

  if (currentStreak > 0) {
    const streakBonus = awardXP(totalXP, 'maintain_streak')
    totalXP = streakBonus.newXP
  }

  const updatedStats: UserStats = {
    ...stats,
    xp: totalXP,
    level: newLevel,
    currentStreak,
    longestStreak: Math.max(stats.longestStreak, computed.longestStreak),
    totalWorkouts: computed.totalWorkouts,
    totalCalories: computed.totalCalories,
    totalMinutes: computed.totalMinutes,
    personalRecords: computed.personalRecords,
  }
  await saveUserStats(updatedStats)

  const today = toISODate()
  const missions = await getDailyMissions(userId, today)
  const updatedMissions = missions.map((m) =>
    m.type === 'workout' && !m.completed
      ? { ...m, progress: m.progress + 1, completed: m.progress + 1 >= m.target }
      : m,
  )
  await saveDailyMissions(userId, today, updatedMissions)

  const weekly = await getWeeklyChallenge(userId)
  if (!weekly.completed) {
    const newProgress = weekly.type === 'workouts' ? weekly.progress + 1 : weekly.progress
    const completed = newProgress >= weekly.target
    await saveWeeklyChallenge({ ...weekly, progress: newProgress, completed })
  }

  const unlocked = await getUserAchievements(userId)
  const unlockedIds = new Set(unlocked.map((a) => a.achievementId))
  const friendCount = await getFriendCount(userId)

  const newAchievements = checkNewAchievements({
    history,
    unlockedIds,
    friendCount,
    challengesWon: stats.challengesWon,
    challengesCompleted: 0,
    isTopOfLeaderboard: false,
    monthlyWin: false,
  })

  let finalXP = totalXP
  let finalLevel = getLevelForXP(totalXP)
  for (const achievement of newAchievements) {
    await unlockAchievement(createUserAchievement(userId, achievement.id))
    await createNotification({
      userId,
      senderId: userId,
      senderName: 'You',
      type: 'achievement',
      title: 'Achievement Unlocked!',
      message: `${achievement.icon} ${achievement.name}`,
      link: '/achievements',
    })
    const bonus = awardXP(finalXP, 'achievement_earned')
    finalXP = bonus.newXP
    finalLevel = bonus.newLevel
  }

  if (newAchievements.length > 0) {
    await saveUserStats({ ...updatedStats, xp: finalXP, level: finalLevel })
  }

  return {
    xpEarned: finalXP - stats.xp,
    leveledUp: finalLevel > stats.level,
    newLevel: finalLevel,
    newAchievements: newAchievements.map((a) => a.id),
  }
}

export async function onWeightUpdated(userId: string): Promise<number> {
  const stats = await getUserStats(userId)
  const { newXP } = awardXP(stats.xp, 'weight_updated')
  await saveUserStats({ ...stats, xp: newXP, level: awardXP(stats.xp, 'weight_updated').newLevel })

  const today = toISODate()
  const missions = await getDailyMissions(userId, today)
  const updated = missions.map((m) =>
    m.type === 'weight_update' && !m.completed
      ? { ...m, progress: 1, completed: true }
      : m,
  )
  await saveDailyMissions(userId, today, updated)

  return newXP - stats.xp
}

export async function onFriendAccepted(userId: string): Promise<number> {
  const stats = await getUserStats(userId)
  const friendCount = await getFriendCount(userId)
  const { newXP, newLevel } = awardXP(stats.xp, 'invite_friend')
  await saveUserStats({ ...stats, xp: newXP, level: newLevel, friendCount })
  return newXP - stats.xp
}

export async function onChallengeWon(userId: string): Promise<number> {
  const stats = await getUserStats(userId)
  const { newXP, newLevel } = awardXP(stats.xp, 'challenge_won')
  await saveUserStats({
    ...stats,
    xp: newXP,
    level: newLevel,
    challengesWon: stats.challengesWon + 1,
  })
  return newXP - stats.xp
}
