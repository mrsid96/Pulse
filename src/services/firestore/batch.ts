import { writeBatch, doc } from 'firebase/firestore'
import { db } from '@/services/firebase/config'
import type { WorkoutDay } from '@/types'

const BATCH_SIZE = 450

export async function saveWorkoutDaysBatched(days: WorkoutDay[]): Promise<void> {
  for (let i = 0; i < days.length; i += BATCH_SIZE) {
    const batch = writeBatch(db)
    const chunk = days.slice(i, i + BATCH_SIZE)
    chunk.forEach((day) => {
      batch.set(doc(db, 'workoutDays', day.id), day)
    })
    await batch.commit()
  }
}
