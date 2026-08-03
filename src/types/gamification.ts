export interface UserStats {
  userId: string
  xp: number
  level: number
  currentStreak: number
  longestStreak: number
  totalWorkouts: number
  totalCalories: number
  totalMinutes: number
  challengesWon: number
  friendCount: number
  streakSaverMonth?: string
  streakSaverUsed: boolean
  personalRecords: PersonalRecords
  updatedAt: string
}

export interface PersonalRecords {
  longestWorkout: number
  fastestWorkout: number
  longestStreak: number
  mostCalories: number
  bestWeekWorkouts: number
  mostMinutes: number
}

export type MissionType =
  | 'workout'
  | 'hydration'
  | 'steps'
  | 'stretching'
  | 'weight_update'
  | 'log_progress'

export interface DailyMission {
  id: string
  userId: string
  date: string
  type: MissionType
  title: string
  description: string
  target: number
  progress: number
  xpReward: number
  completed: boolean
}

export interface WeeklyChallenge {
  id: string
  userId: string
  weekStart: string
  title: string
  description: string
  type: 'workouts' | 'minutes' | 'calories' | 'complete_all'
  target: number
  progress: number
  xpReward: number
  completed: boolean
}

export interface MonthlySummary {
  month: string
  workoutCount: number
  calories: number
  hours: number
  xp: number
  achievements: number
  longestStreak: number
  consistency: number
}

export type XPEventType =
  | 'workout_completed'
  | 'complete_week'
  | 'weight_updated'
  | 'achievement_earned'
  | 'invite_friend'
  | 'challenge_won'
  | 'daily_mission'
  | 'weekly_mission'
  | 'maintain_streak'

export const XP_REWARDS: Record<XPEventType, number> = {
  workout_completed: 100,
  complete_week: 500,
  weight_updated: 20,
  achievement_earned: 100,
  invite_friend: 300,
  challenge_won: 250,
  daily_mission: 75,
  weekly_mission: 500,
  maintain_streak: 20,
}

export const MAX_FRIENDS = 100
export const MAX_ACTIVE_CHALLENGES = 10
