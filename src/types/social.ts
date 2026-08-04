export type FriendRequestStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled'

export interface FriendRequest {
  id: string
  senderId: string
  receiverId: string
  status: FriendRequestStatus
  createdAt: string
}

export interface Friend {
  id: string
  user1: string
  user2: string
  createdAt: string
}

export type ChallengeType =
  | 'highest_xp'
  | 'most_workouts'
  | 'longest_streak'
  | 'most_minutes'
  | 'first_to_workouts'

export type ChallengeStatus = 'pending' | 'accepted' | 'running' | 'completed' | 'expired'

export interface Challenge {
  id: string
  type: ChallengeType
  startDate: string
  endDate: string
  participants: string[]
  challengerId: string
  challengedId: string
  winner?: string
  status: ChallengeStatus
  targetWorkouts?: number
  createdAt: string
}

export type LeaderboardPeriod = 'weekly' | 'monthly' | 'allTime'

export interface LeaderboardEntry {
  userId: string
  name: string
  photoURL: string | null
  username: string
  xp: number
  workouts: number
  streak: number
  rank: number
}

export interface FriendProfile {
  uid: string
  name: string
  username: string
  photoURL: string | null
  xp: number
  level: number
  currentStreak: number
  longestStreak: number
  totalWorkouts: number
  weeklyWorkouts: number
  achievements: string[]
}
