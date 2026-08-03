import type { OnboardingData, MuscleGroup, Equipment, Difficulty } from '@/types'
import { fetchAllExercises, hasDemonstrationImage } from './client'
import type { ExerciseDbExercise } from './types'
import {
  EQUIPMENT_TO_API,
  MUSCLE_TO_BODY_PARTS,
  getPrimaryMuscle,
  mapExerciseDbEquipment,
} from './mappers'

export interface PlannerExercise {
  id: string
  name: string
  primaryMuscle: MuscleGroup
  secondaryMuscle: MuscleGroup[]
  difficulty: Difficulty
  equipment: Equipment[]
  estimatedDuration: number
  sets: number
  reps: string
  restTime: number
  caloriesEstimate: number
  gifUrl: string
  instructions: string[]
}

function inferDifficulty(exercise: ExerciseDbExercise): Difficulty {
  const eqs = (exercise.equipments ?? []).map((e) => e.toLowerCase())
  if (
    eqs.every((e) =>
      ['none (bodyweight exercise)', 'resistance band', 'gym mat', 'swiss ball'].includes(e),
    )
  ) {
    return 'beginner'
  }
  if (eqs.some((e) => ['barbell', 'sz-bar', 'cable machine'].includes(e))) {
    return 'advanced'
  }
  return 'intermediate'
}

function toPlannerExercise(exercise: ExerciseDbExercise): PlannerExercise {
  const primaryMuscle = getPrimaryMuscle(exercise)
  return {
    id: exercise.exerciseId,
    name: exercise.name,
    primaryMuscle,
    secondaryMuscle: [],
    difficulty: inferDifficulty(exercise),
    equipment: mapExerciseDbEquipment(exercise.equipments),
    estimatedDuration: 4,
    sets: 3,
    reps: '10-12',
    restTime: 60,
    caloriesEstimate: 5,
    gifUrl: exercise.gifUrl,
    instructions: exercise.instructions ?? [],
  }
}

function isExerciseAllowed(
  exercise: PlannerExercise,
  _injuries: OnboardingData['injuries'],
  equipment: Equipment[],
): boolean {
  if (equipment.includes('full_gym')) return true
  return exercise.equipment.some((eq) => equipment.includes(eq) || eq === 'none')
}

export async function loadPlannerExercises(data: OnboardingData): Promise<PlannerExercise[]> {
  const bodyParts = new Set<string>()
  for (const muscle of Object.keys(MUSCLE_TO_BODY_PARTS) as MuscleGroup[]) {
    MUSCLE_TO_BODY_PARTS[muscle].forEach((bp) => bodyParts.add(bp))
  }

  const apiEquipments = new Set<string>()
  for (const eq of data.equipment) {
    EQUIPMENT_TO_API[eq]?.forEach((e) => apiEquipments.add(e))
  }

  const equipmentFilter = apiEquipments.size > 0 ? [...apiEquipments].join(',') : undefined
  const seen = new Map<string, PlannerExercise>()

  for (const bodyPart of bodyParts) {
    const exercises = await fetchAllExercises({
      bodyParts: bodyPart,
      equipments: equipmentFilter,
    })

    for (const raw of exercises) {
      if (!hasDemonstrationImage(raw.gifUrl)) continue
      const exercise = toPlannerExercise(raw)
      if (!isExerciseAllowed(exercise, data.injuries, data.equipment)) continue
      if (!seen.has(exercise.id)) {
        seen.set(exercise.id, exercise)
      }
    }
  }

  return [...seen.values()]
}
