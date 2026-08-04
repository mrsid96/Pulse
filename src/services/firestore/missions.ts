import { doc, setDoc, getDoc } from 'firebase/firestore'
import { db } from '@/services/firebase/config'
import type { DailyMission, WeeklyChallenge } from '@/types/gamification'
import { generateDailyMissions, generateWeeklyChallenge } from '@/services/gamification/missions'
import { toISODate } from '@/utils/format'

export async function getDailyMissions(userId: string, date = toISODate()): Promise<DailyMission[]> {
  const docId = `${userId}_${date}`
  const snap = await getDoc(doc(db, 'dailyMissions', docId))
  if (snap.exists()) return snap.data().missions as DailyMission[]

  const missions = generateDailyMissions(userId, date)
  await setDoc(doc(db, 'dailyMissions', docId), { userId, date, missions })
  return missions
}

export async function saveDailyMissions(userId: string, date: string, missions: DailyMission[]): Promise<void> {
  const docId = `${userId}_${date}`
  await setDoc(doc(db, 'dailyMissions', docId), { userId, date, missions })
}

export async function getWeeklyChallenge(userId: string): Promise<WeeklyChallenge> {
  const weekStart = getWeekStart()
  const docId = `${userId}_${weekStart}`
  const snap = await getDoc(doc(db, 'weeklyChallenges', docId))
  if (snap.exists()) return snap.data() as WeeklyChallenge

  const challenge = generateWeeklyChallenge(userId)
  await setDoc(doc(db, 'weeklyChallenges', docId), challenge)
  return challenge
}

export async function saveWeeklyChallenge(challenge: WeeklyChallenge): Promise<void> {
  await setDoc(doc(db, 'weeklyChallenges', challenge.id), challenge)
}

function getWeekStart(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return toISODate(d)
}
