import { doc, setDoc, getDoc } from 'firebase/firestore'
import { db } from '@/services/firebase/config'
import type { MonthlySummary } from '@/types/gamification'

export interface SharedSummary {
  id: string
  userId: string
  userName: string
  photoURL: string | null
  level: number
  summary: MonthlySummary
  createdAt: string
}

function generateShareId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

export async function createSharedSummary(data: Omit<SharedSummary, 'id' | 'createdAt'>): Promise<string> {
  const id = generateShareId()
  await setDoc(doc(db, 'sharedSummaries', id), {
    ...data,
    id,
    createdAt: new Date().toISOString(),
  })
  return id
}

export async function getSharedSummary(shareId: string): Promise<SharedSummary | null> {
  const snap = await getDoc(doc(db, 'sharedSummaries', shareId))
  return snap.exists() ? (snap.data() as SharedSummary) : null
}
