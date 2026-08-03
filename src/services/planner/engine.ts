import { addDays, format, parseISO } from 'date-fns'
import type {
  OnboardingData,
  WorkoutPlan,
  WorkoutDay,
  WorkoutExercise,
  MuscleGroup,
  DayOfWeek,
  Injury,
  Equipment,
  Difficulty,
} from '@/types'
import type { PlannerExercise } from '@/services/exercisedb/planner'
import { hasDemonstrationImage } from '@/services/exercisedb/client'
import { WORKOUT_SPLITS, SPLIT_MUSCLES, INJURY_EXERCISE_BLACKLIST } from '@/constants'
import { toISODate } from '@/utils/format'

function isExerciseAllowed(exercise: PlannerExercise, injuries: Injury[], equipment: Equipment[]): boolean {
  for (const injury of injuries) {
    if (injury === 'none') continue
    const blacklist = INJURY_EXERCISE_BLACKLIST[injury]
    if (blacklist.some((b) => exercise.id.includes(b.replace(/-/g, '')) || exercise.id === b)) {
      return false
    }
  }

  if (equipment.includes('full_gym')) return true
  return exercise.equipment.some((eq) => equipment.includes(eq) || eq === 'none')
}

function getDifficultyFilter(experience: string): Difficulty[] {
  switch (experience) {
    case 'never_exercised':
    case 'beginner':
      return ['beginner']
    case 'intermediate':
      return ['beginner', 'intermediate']
    case 'advanced':
      return ['beginner', 'intermediate', 'advanced']
    default:
      return ['beginner']
  }
}

function selectExercises(
  muscles: MuscleGroup[],
  data: OnboardingData,
  count: number,
  weekNumber: number,
  library: PlannerExercise[],
): PlannerExercise[] {
  const difficulties = getDifficultyFilter(data.experience)
  const selected: PlannerExercise[] = []
  const usedIds = new Set<string>()

  for (const muscle of muscles) {
    const candidates = library.filter(
      (e) =>
        hasDemonstrationImage(e.gifUrl) &&
        (e.primaryMuscle === muscle || e.secondaryMuscle.includes(muscle)) &&
        difficulties.includes(e.difficulty) &&
        isExerciseAllowed(e, data.injuries, data.equipment) &&
        !usedIds.has(e.id),
    )

    const perMuscle = Math.ceil(count / muscles.length)
    const sorted = candidates.sort((a, b) => a.id.localeCompare(b.id))

    for (let i = 0; i < perMuscle && selected.length < count; i++) {
      const idx = (i + weekNumber - 1) % sorted.length
      const exercise = sorted[idx]
      if (exercise && !usedIds.has(exercise.id)) {
        selected.push(exercise)
        usedIds.add(exercise.id)
      }
    }
  }

  while (selected.length < count) {
    const remaining = library.filter(
      (e) =>
        hasDemonstrationImage(e.gifUrl) &&
        difficulties.includes(e.difficulty) &&
        isExerciseAllowed(e, data.injuries, data.equipment) &&
        !usedIds.has(e.id),
    )
    const idx = (selected.length + weekNumber) % remaining.length
    if (remaining[idx]) {
      selected.push(remaining[idx])
      usedIds.add(remaining[idx].id)
    } else break
  }

  return selected
}

function getExerciseCount(maxTime: number, experience: string): number {
  const base = Math.floor(maxTime / 8)
  switch (experience) {
    case 'never_exercised':
      return Math.min(base, 5)
    case 'beginner':
      return Math.min(base, 6)
    case 'intermediate':
      return Math.min(base, 8)
    case 'advanced':
      return Math.min(base, 10)
    default:
      return Math.min(base, 6)
  }
}

function applyProgressiveOverload(exercise: PlannerExercise, weekNumber: number): { sets: number; reps: string; restTime: number } {
  const phase = Math.floor((weekNumber - 1) / 4)
  let { sets, reps, restTime } = exercise

  switch (phase % 4) {
    case 0:
      sets = Math.min(sets + Math.floor(weekNumber / 4), 5)
      break
    case 1: {
      const repMatch = reps.match(/(\d+)/)
      if (repMatch) {
        const baseRep = parseInt(repMatch[1])
        reps = reps.replace(/\d+/, String(baseRep + 2))
      }
      break
    }
    case 2:
      sets = sets
      break
    case 3:
      restTime = Math.max(restTime - 15, 30)
      break
  }

  return { sets, reps, restTime }
}

function getSplitType(frequency: number): string[] {
  const clamped = Math.max(2, Math.min(7, frequency))
  return WORKOUT_SPLITS[clamped] || WORKOUT_SPLITS[3]
}

function getWorkoutDates(
  startDate: Date,
  workoutDays: DayOfWeek[],
  totalDays: number,
): { date: Date; dayOfWeek: DayOfWeek }[] {
  const dates: { date: Date; dayOfWeek: DayOfWeek }[] = []
  let current = startDate

  while (dates.length < totalDays) {
    const dayName = format(current, 'EEEE').toLowerCase() as DayOfWeek
    if (workoutDays.includes(dayName)) {
      dates.push({ date: new Date(current), dayOfWeek: dayName })
    }
    current = addDays(current, 1)
  }

  return dates
}

export function generateWorkoutPlan(
  userId: string,
  data: OnboardingData,
  exerciseLibrary: PlannerExercise[],
): { plan: WorkoutPlan; days: WorkoutDay[] } {
  const startDate = new Date()
  const endDate = addDays(startDate, data.goalTimeline)
  const split = getSplitType(data.workoutFrequency)
  const planId = `plan_${userId}_${Date.now()}`

  const plan: WorkoutPlan = {
    id: planId,
    userId,
    goal: data.goal,
    experience: data.experience,
    timeline: data.goalTimeline,
    frequency: data.workoutFrequency,
    startDate: toISODate(startDate),
    endDate: toISODate(endDate),
    currentWeek: 1,
    split,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  const totalWorkoutDays = Math.ceil((data.goalTimeline / 7) * data.workoutFrequency)
  const workoutDates = getWorkoutDates(startDate, data.workoutDays, totalWorkoutDays)
  const exerciseCount = getExerciseCount(data.maxWorkoutTime, data.experience)

  const days: WorkoutDay[] = workoutDates.map((wd, index) => {
    const weekNumber = Math.floor(index / data.workoutFrequency) + 1
    const splitIndex = index % split.length
    const workoutType = split[splitIndex]
    const muscles = SPLIT_MUSCLES[workoutType] || ['full_body']

    const exercises = selectExercises(muscles, data, exerciseCount, weekNumber, exerciseLibrary)
    const workoutExercises: WorkoutExercise[] = exercises.map((ex) => {
      const overload = applyProgressiveOverload(ex, weekNumber)
      return {
        exerciseId: ex.id,
        name: ex.name,
        sets: overload.sets,
        reps: overload.reps,
        restTime: overload.restTime,
        completed: false,
        skipped: false,
      }
    })

    const estimatedDuration = exercises.reduce((sum, e) => sum + e.estimatedDuration, 0)
    const caloriesEstimate = exercises.reduce((sum, e) => sum + e.caloriesEstimate * overloadSets(e, weekNumber), 0)

    return {
      id: `day_${planId}_${index}`,
      planId,
      userId,
      date: toISODate(wd.date),
      dayOfWeek: wd.dayOfWeek,
      muscleGroup: muscles[0],
      workoutType,
      exercises: workoutExercises,
      estimatedDuration: Math.min(estimatedDuration, data.maxWorkoutTime),
      caloriesEstimate,
      status: 'scheduled' as const,
      weekNumber,
      dayNumber: index + 1,
    }
  })

  return { plan, days }
}

function overloadSets(exercise: PlannerExercise, weekNumber: number): number {
  return applyProgressiveOverload(exercise, weekNumber).sets
}

export function rescheduleMissedWorkouts(days: WorkoutDay[]): WorkoutDay[] {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date))
  const today = toISODate()

  let shiftDays = 0
  return sorted.map((day) => {
    if (day.status === 'missed') {
      shiftDays++
      const newDate = addDays(parseISO(day.date), shiftDays)
      return { ...day, date: toISODate(newDate), status: 'scheduled' as const }
    }
    if (shiftDays > 0 && day.status === 'scheduled') {
      const newDate = addDays(parseISO(day.date), shiftDays)
      return { ...day, date: toISODate(newDate) }
    }
    if (day.status === 'scheduled' && day.date < today) {
      return { ...day, status: 'missed' as const }
    }
    return day
  })
}

export function findReplacementExercise(
  originalExerciseId: string,
  data: OnboardingData,
  excludeIds: string[],
  library: PlannerExercise[],
): PlannerExercise | null {
  const original = library.find((e) => e.id === originalExerciseId)
  if (!original) return null

  const candidates = library.filter(
    (e) =>
      e.id !== originalExerciseId &&
      !excludeIds.includes(e.id) &&
      e.primaryMuscle === original.primaryMuscle &&
      isExerciseAllowed(e, data.injuries, data.equipment),
  )

  return candidates[0] || null
}
