import {
  doc, getDoc, setDoc, collection, query, where, getDocs, limit,
} from 'firebase/firestore'
import { db } from '@/services/firebase/config'
import type { UserStats, PersonalRecords } from '@/types/gamification'
import type { UserProfile } from '@/types'

const DEFAULT_RECORDS: PersonalRecords = {
  longestWorkout: 0, fastestWorkout: 0, longestStreak: 0,
  mostCalories: 0, bestWeekWorkouts: 0, mostMinutes: 0,
}

export function defaultUserStats(userId: string): UserStats {
  return {
    userId, xp: 0, level: 1, currentStreak: 0, longestStreak: 0,
    totalWorkouts: 0, totalCalories: 0, totalMinutes: 0,
    challengesWon: 0, friendCount: 0, streakSaverUsed: false,
    personalRecords: { ...DEFAULT_RECORDS },
    updatedAt: new Date().toISOString(),
  }
}

export async function getUserStats(userId: string): Promise<UserStats> {
  const snap = await getDoc(doc(db, 'userStats', userId))
  return snap.exists() ? (snap.data() as UserStats) : defaultUserStats(userId)
}

export async function saveUserStats(stats: UserStats): Promise<void> {
  await setDoc(doc(db, 'userStats', stats.userId), { ...stats, updatedAt: new Date().toISOString() })
}

export async function updateUserStats(userId: string, updates: Partial<UserStats>): Promise<void> {
  const existing = await getUserStats(userId)
  await saveUserStats({ ...existing, ...updates, userId })
}

export function generateUsername(name: string, uid: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'user'
  return `${base}${uid.slice(0, 4)}`
}

export async function searchUsers(term: string, currentUserId: string): Promise<UserProfile[]> {
  const lower = term.toLowerCase().trim()
  if (!lower) return []

  const results: UserProfile[] = []
  const seen = new Set<string>()

  const usernameQ = query(
    collection(db, 'users'),
    where('username', '>=', lower),
    where('username', '<=', lower + '\uf8ff'),
    limit(10),
  )
  const usernameSnap = await getDocs(usernameQ)
  for (const d of usernameSnap.docs) {
    const profile = d.data() as UserProfile
    if (profile.uid !== currentUserId && !seen.has(profile.uid)) {
      seen.add(profile.uid)
      results.push(profile)
    }
  }

  const emailQ = query(
    collection(db, 'users'),
    where('email', '==', lower),
    limit(5),
  )
  const emailSnap = await getDocs(emailQ)
  for (const d of emailSnap.docs) {
    const profile = d.data() as UserProfile
    if (profile.uid !== currentUserId && !seen.has(profile.uid)) {
      seen.add(profile.uid)
      results.push(profile)
    }
  }

  return results
}

export async function getUserProfileById(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? (snap.data() as UserProfile) : null
}

export async function getUserProfilesByIds(uids: string[]): Promise<Map<string, UserProfile>> {
  const map = new Map<string, UserProfile>()
  await Promise.all(uids.map(async (uid) => {
    const profile = await getUserProfileById(uid)
    if (profile) map.set(uid, profile)
  }))
  return map
}
