import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  deleteDoc,
  type DocumentData,
} from 'firebase/firestore'
import { db } from '@/services/firebase/config'
import type {
  UserProfile,
  UserPreferences,
  WorkoutPlan,
  WorkoutDay,
  WorkoutHistoryEntry,
  WeightEntry,
  MeasurementEntry,
  UserAchievement,
} from '@/types'

function userRef(uid: string) {
  return doc(db, 'users', uid)
}

function prefsRef(uid: string) {
  return doc(db, 'userPreferences', uid)
}

export async function createUserProfile(user: UserProfile): Promise<void> {
  await setDoc(userRef(user.uid), user)
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(userRef(uid))
  return snap.exists() ? (snap.data() as UserProfile) : null
}

export async function saveUserPreferences(uid: string, prefs: UserPreferences): Promise<void> {
  await setDoc(prefsRef(uid), prefs)
}

export async function getUserPreferences(uid: string): Promise<UserPreferences | null> {
  const snap = await getDoc(prefsRef(uid))
  return snap.exists() ? (snap.data() as UserPreferences) : null
}

export async function updateUserPreferences(uid: string, updates: Partial<UserPreferences>): Promise<void> {
  await updateDoc(prefsRef(uid), updates as DocumentData)
}

export async function saveWorkoutPlan(plan: WorkoutPlan): Promise<void> {
  await setDoc(doc(db, 'workoutPlans', plan.id), plan)
}

export async function getActiveWorkoutPlan(userId: string): Promise<WorkoutPlan | null> {
  if (!userId) return null

  const q = query(collection(db, 'workoutPlans'), where('userId', '==', userId))
  const snap = await getDocs(q)
  if (snap.empty) return null

  const plans = snap.docs.map((d) => ({
    ...(d.data() as WorkoutPlan),
    id: (d.data() as WorkoutPlan).id || d.id,
  }))
  plans.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return plans[0] ?? null
}

export async function saveWorkoutDays(days: WorkoutDay[]): Promise<void> {
  await Promise.all(days.map((day) => setDoc(doc(db, 'workoutDays', day.id), day)))
}

export async function getWorkoutDays(planId: string, userId: string): Promise<WorkoutDay[]> {
  if (!planId || !userId) return []

  const q = query(
    collection(db, 'workoutDays'),
    where('planId', '==', planId),
    where('userId', '==', userId),
  )
  const snap = await getDocs(q)
  const days = snap.docs.map((d) => d.data() as WorkoutDay)
  days.sort((a, b) => a.dayNumber - b.dayNumber)
  return days
}

export async function updateWorkoutDay(day: WorkoutDay): Promise<void> {
  await setDoc(doc(db, 'workoutDays', day.id), day)
}

export async function getWorkoutDayById(id: string): Promise<WorkoutDay | null> {
  const snap = await getDoc(doc(db, 'workoutDays', id))
  return snap.exists() ? (snap.data() as WorkoutDay) : null
}

export async function addWorkoutHistory(entry: WorkoutHistoryEntry): Promise<void> {
  await addDoc(collection(db, 'workoutHistory'), entry)
}

export async function getWorkoutHistory(userId: string): Promise<WorkoutHistoryEntry[]> {
  if (!userId) return []

  const q = query(collection(db, 'workoutHistory'), where('userId', '==', userId))
  const snap = await getDocs(q)
  const history = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as WorkoutHistoryEntry)
  history.sort((a, b) => b.completedAt.localeCompare(a.completedAt))
  return history
}

export async function addWeightEntry(entry: WeightEntry): Promise<void> {
  await addDoc(collection(db, 'weightHistory'), entry)
}

export async function getWeightHistory(userId: string): Promise<WeightEntry[]> {
  const q = query(collection(db, 'weightHistory'), where('userId', '==', userId))
  const snap = await getDocs(q)
  const entries = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as WeightEntry)
  entries.sort((a, b) => b.date.localeCompare(a.date))
  return entries
}

export async function addMeasurement(entry: MeasurementEntry): Promise<void> {
  await addDoc(collection(db, 'measurements'), entry)
}

export async function getMeasurements(userId: string): Promise<MeasurementEntry[]> {
  const q = query(collection(db, 'measurements'), where('userId', '==', userId))
  const snap = await getDocs(q)
  const entries = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as MeasurementEntry)
  entries.sort((a, b) => b.date.localeCompare(a.date))
  return entries
}

export async function addFavoriteExercise(userId: string, exerciseId: string): Promise<void> {
  await setDoc(doc(db, 'favoriteExercises', `${userId}_${exerciseId}`), {
    userId,
    exerciseId,
    createdAt: new Date().toISOString(),
  })
}

export async function removeFavoriteExercise(userId: string, exerciseId: string): Promise<void> {
  await deleteDoc(doc(db, 'favoriteExercises', `${userId}_${exerciseId}`))
}

export async function getFavoriteExercises(userId: string): Promise<string[]> {
  const q = query(collection(db, 'favoriteExercises'), where('userId', '==', userId))
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data().exerciseId as string)
}

export async function unlockAchievement(achievement: UserAchievement): Promise<void> {
  await setDoc(doc(db, 'userAchievements', achievement.id), achievement)
}

export async function getUserAchievements(userId: string): Promise<UserAchievement[]> {
  const q = query(collection(db, 'userAchievements'), where('userId', '==', userId))
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data() as UserAchievement)
}
