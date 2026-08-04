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

/** Searchable tokens: each name word, email local-part, username */
export function buildSearchTokens(name: string, email: string, username?: string): string[] {
  const tokens = new Set<string>()
  for (const word of name.toLowerCase().split(/[^a-z0-9]+/)) {
    if (word.length >= 2) tokens.add(word)
  }
  const emailLocal = email.split('@')[0]?.toLowerCase()
  if (emailLocal && emailLocal.length >= 2) tokens.add(emailLocal)
  if (username && username.length >= 2) tokens.add(username.toLowerCase())
  return [...tokens]
}

export function buildProfileSearchFields(name: string, email: string, uid: string, username?: string) {
  const resolvedUsername = username || generateUsername(name, uid)
  return {
    nameLower: name.toLowerCase(),
    username: resolvedUsername,
    searchTokens: buildSearchTokens(name, email, resolvedUsername),
  }
}

export async function ensureUserSearchFields(profile: UserProfile): Promise<UserProfile> {
  const fields = buildProfileSearchFields(profile.name, profile.email, profile.uid, profile.username)
  const needsUpdate =
    !profile.nameLower ||
    !profile.username ||
    !profile.searchTokens?.length

  if (needsUpdate) {
    const updated = { ...profile, ...fields, updatedAt: new Date().toISOString() }
    await setDoc(doc(db, 'users', profile.uid), updated, { merge: true })
    return updated
  }
  return profile
}

function addUnique(results: UserProfile[], seen: Set<string>, profile: UserProfile, currentUserId: string) {
  if (profile.uid !== currentUserId && !seen.has(profile.uid)) {
    seen.add(profile.uid)
    results.push(profile)
  }
}

export async function searchUsers(term: string, currentUserId: string): Promise<UserProfile[]> {
  const lower = term.toLowerCase().trim()
  if (!lower || lower.length < 2) return []

  const results: UserProfile[] = []
  const seen = new Set<string>()

  const usernameTerm = lower.startsWith('@') ? lower.slice(1) : lower

  const usernameQ = query(
    collection(db, 'users'),
    where('username', '>=', usernameTerm),
    where('username', '<=', usernameTerm + '\uf8ff'),
    limit(10),
  )
  const usernameSnap = await getDocs(usernameQ)
  for (const d of usernameSnap.docs) {
    addUnique(results, seen, d.data() as UserProfile, currentUserId)
  }

  // Match any word in the name (e.g. "smruti" → "SMRUTI BARSHA DAS")
  const tokenQ = query(
    collection(db, 'users'),
    where('searchTokens', 'array-contains', usernameTerm),
    limit(10),
  )
  const tokenSnap = await getDocs(tokenQ)
  for (const d of tokenSnap.docs) {
    addUnique(results, seen, d.data() as UserProfile, currentUserId)
  }

  // Prefix match on full name (e.g. "smruti bar" → "smruti barsha das")
  const nameQ = query(
    collection(db, 'users'),
    where('nameLower', '>=', lower),
    where('nameLower', '<=', lower + '\uf8ff'),
    limit(10),
  )
  const nameSnap = await getDocs(nameQ)
  for (const d of nameSnap.docs) {
    addUnique(results, seen, d.data() as UserProfile, currentUserId)
  }

  if (lower.includes('@')) {
    const emailQ = query(collection(db, 'users'), where('email', '==', lower), limit(5))
    const emailSnap = await getDocs(emailQ)
    for (const d of emailSnap.docs) {
      addUnique(results, seen, d.data() as UserProfile, currentUserId)
    }
  }

  // Fallback for legacy profiles missing searchTokens (small user base)
  if (results.length === 0) {
    const allSnap = await getDocs(query(collection(db, 'users'), limit(100)))
    for (const d of allSnap.docs) {
      const p = d.data() as UserProfile
      const nameLower = p.nameLower ?? p.name?.toLowerCase() ?? ''
      const matches =
        nameLower.includes(lower) ||
        p.name?.toLowerCase().includes(lower) ||
        p.email?.toLowerCase() === lower ||
        p.username?.toLowerCase().includes(usernameTerm)
      if (matches) addUnique(results, seen, p, currentUserId)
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
