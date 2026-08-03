import type { Equipment, MuscleGroup } from '@/types'
import type { ExerciseDbExercise } from './types'

/** wger exercise category → app muscle group */
const BODY_PART_TO_MUSCLE: Record<string, MuscleGroup> = {
  chest: 'chest',
  back: 'back',
  shoulders: 'shoulders',
  arms: 'arms',
  legs: 'legs',
  calves: 'legs',
  abs: 'core',
  cardio: 'cardio',
}

const EQUIPMENT_MAP: Record<string, Equipment> = {
  'none (bodyweight exercise)': 'none',
  dumbbell: 'dumbbells',
  barbell: 'barbell',
  'sz-bar': 'barbell',
  'resistance band': 'resistance_bands',
  'pull-up bar': 'pull_up_bar',
  bench: 'bench',
  'incline bench': 'bench',
  'cable machine': 'full_gym',
  kettlebell: 'dumbbells',
  'gym mat': 'none',
  'swiss ball': 'none',
}

export function mapBodyPartToMuscle(bodyPart: string): MuscleGroup {
  return BODY_PART_TO_MUSCLE[bodyPart.toLowerCase()] ?? 'full_body'
}

export function mapExerciseDbEquipment(equipments: string[] = []): Equipment[] {
  const mapped = equipments
    .map((eq) => EQUIPMENT_MAP[eq.toLowerCase()])
    .filter((eq): eq is Equipment => Boolean(eq))

  return mapped.length > 0 ? [...new Set(mapped)] : ['none']
}

export function getPrimaryMuscle(exercise: ExerciseDbExercise): MuscleGroup {
  const bodyPart = exercise.bodyParts?.[0]
  if (bodyPart) return mapBodyPartToMuscle(bodyPart)
  return 'full_body'
}

export function formatInstructions(instructions: string[] = []): string[] {
  return instructions.map((step) => step.replace(/^Step:\d+\s*/i, '').trim())
}

export const MUSCLE_TO_BODY_PARTS: Record<MuscleGroup, string[]> = {
  chest: ['Chest'],
  back: ['Back'],
  legs: ['Legs', 'Calves'],
  shoulders: ['Shoulders'],
  arms: ['Arms'],
  core: ['Abs'],
  cardio: ['Cardio'],
  full_body: ['Chest', 'Back', 'Legs', 'Abs'],
  stretching: ['Back', 'Abs'],
}

export const EQUIPMENT_TO_API: Record<Equipment, string[]> = {
  none: ['none (bodyweight exercise)'],
  dumbbells: ['dumbbell', 'kettlebell'],
  resistance_bands: ['resistance band'],
  barbell: ['barbell', 'sz-bar'],
  pull_up_bar: ['pull-up bar', 'none (bodyweight exercise)'],
  bench: ['bench', 'incline bench', 'dumbbell', 'barbell'],
  full_gym: ['cable machine'],
}
