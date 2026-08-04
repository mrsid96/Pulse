import {
  doc, setDoc, collection, query, where, getDocs, updateDoc, addDoc,
} from 'firebase/firestore'
import { db } from '@/services/firebase/config'
import type { Challenge, ChallengeType, ChallengeStatus } from '@/types/social'
import { MAX_ACTIVE_CHALLENGES } from '@/types/gamification'
import { createNotification } from '@/services/firestore/notifications'
import { getUserProfileById } from '@/services/firestore/users'
import { toISODate } from '@/utils/format'

const CHALLENGE_LABELS: Record<ChallengeType, string> = {
  highest_xp: 'Highest XP',
  most_workouts: 'Most Workouts',
  longest_streak: 'Longest Streak',
  most_minutes: 'Most Minutes',
  first_to_workouts: 'First to 10 Workouts',
}

export function getChallengeLabel(type: ChallengeType): string {
  return CHALLENGE_LABELS[type]
}

export async function createChallenge(
  challengerId: string,
  challengedId: string,
  type: ChallengeType,
  durationDays: 7 | 14 | 30,
): Promise<Challenge> {
  if (challengerId === challengedId) throw new Error('Cannot challenge yourself')

  const active = await getActiveChallenges(challengerId)
  if (active.length >= MAX_ACTIVE_CHALLENGES) throw new Error('Maximum active challenges reached')

  const startDate = toISODate()
  const end = new Date()
  end.setDate(end.getDate() + durationDays)

  const challenge: Challenge = {
    id: '',
    type,
    startDate,
    endDate: toISODate(end),
    participants: [challengerId, challengedId],
    challengerId,
    challengedId,
    status: 'pending',
    targetWorkouts: type === 'first_to_workouts' ? 10 : undefined,
    createdAt: new Date().toISOString(),
  }

  const ref = await addDoc(collection(db, 'challenges'), challenge)
  challenge.id = ref.id
  await setDoc(ref, challenge)

  const challenger = await getUserProfileById(challengerId)
  await createNotification({
    userId: challengedId,
    senderId: challengerId,
    senderName: challenger?.name || 'Someone',
    type: 'challenge_invite',
    title: 'New Challenge',
    message: `${challenger?.name || 'Someone'} challenged you to ${CHALLENGE_LABELS[type]}`,
    link: `/challenges/${challenge.id}`,
  })

  return challenge
}

export async function respondToChallenge(
  challengeId: string, userId: string, accept: boolean,
): Promise<void> {
  const updates: Partial<Challenge> = accept
    ? { status: 'running' as ChallengeStatus }
    : { status: 'expired' as ChallengeStatus }
  await updateDoc(doc(db, 'challenges', challengeId), updates)
  void userId
}

export async function getActiveChallenges(userId: string): Promise<Challenge[]> {
  const q = query(
    collection(db, 'challenges'),
    where('participants', 'array-contains', userId),
    where('status', 'in', ['pending', 'accepted', 'running']),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Challenge)
}

export async function getUserChallenges(userId: string): Promise<Challenge[]> {
  const q = query(
    collection(db, 'challenges'),
    where('participants', 'array-contains', userId),
  )
  const snap = await getDocs(q)
  const challenges = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Challenge)
  challenges.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return challenges
}

export async function completeChallenge(challengeId: string, winnerId: string): Promise<void> {
  await updateDoc(doc(db, 'challenges', challengeId), {
    status: 'completed' as ChallengeStatus,
    winner: winnerId,
  })
}

export async function expireChallenges(): Promise<void> {
  const today = toISODate()
  const q = query(
    collection(db, 'challenges'),
    where('status', '==', 'running'),
  )
  const snap = await getDocs(q)
  for (const d of snap.docs) {
    const c = d.data() as Challenge
    if (c.endDate < today) {
      await updateDoc(doc(db, 'challenges', d.id), { status: 'expired' as ChallengeStatus })
    }
  }
}
