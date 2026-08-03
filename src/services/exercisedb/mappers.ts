import type { Equipment, MuscleGroup } from '@/types'
import type { ExerciseDbExercise } from './types'

const BODY_PART_TO_MUSCLE: Record<string, MuscleGroup> = {
  chest: 'chest',
  back: 'back',
  shoulders: 'shoulders',
  'upper arms': 'arms',
  'lower arms': 'arms',
  'upper legs': 'legs',
  'lower legs': 'legs',
  waist: 'core',
  cardio: 'cardio',
  neck: 'stretching',
}

const EQUIPMENT_MAP: Record<string, Equipment> = {
  'body weight': 'none',
  dumbbell: 'dumbbells',
  barbell: 'barbell',
  'resistance band': 'resistance_bands',
  'pull-up bar': 'pull_up_bar',
  bench: 'bench',
  cable: 'full_gym',
  'smith machine': 'full_gym',
  kettlebell: 'dumbbells',
  'medicine ball': 'none',
  'stability ball': 'none',
  'olympic barbell': 'barbell',
  'ez barbell': 'barbell',
  'leverage machine': 'full_gym',
  'bosu ball': 'none',
  'roller': 'none',
  'rope': 'none',
  'wheel roller': 'none',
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
  chest: ['chest'],
  back: ['back'],
  legs: ['upper legs', 'lower legs'],
  shoulders: ['shoulders'],
  arms: ['upper arms', 'lower arms'],
  core: ['waist'],
  cardio: ['cardio'],
  full_body: ['chest', 'back', 'upper legs', 'waist'],
  stretching: ['back', 'waist'],
}

export const EQUIPMENT_TO_API: Record<Equipment, string[]> = {
  none: ['body weight'],
  dumbbells: ['dumbbell', 'kettlebell'],
  resistance_bands: ['resistance band'],
  barbell: ['barbell', 'olympic barbell', 'ez barbell'],
  pull_up_bar: ['body weight'],
  bench: ['body weight', 'dumbbell', 'barbell', 'bench'],
  full_gym: ['cable', 'leverage machine', 'smith machine'],
}
