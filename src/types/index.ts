export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say'

export type FitnessGoal =
  | 'lose_weight'
  | 'lose_fat'
  | 'gain_muscle'
  | 'body_recomposition'
  | 'general_fitness'
  | 'strength'

export type ExperienceLevel =
  | 'never_exercised'
  | 'beginner'
  | 'intermediate'
  | 'advanced'

export type WorkoutLocation = 'home' | 'gym' | 'both'

export type Equipment =
  | 'none'
  | 'dumbbells'
  | 'resistance_bands'
  | 'barbell'
  | 'pull_up_bar'
  | 'bench'
  | 'full_gym'

export type Injury =
  | 'shoulder'
  | 'knee'
  | 'back'
  | 'wrist'
  | 'neck'
  | 'none'

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'legs'
  | 'shoulders'
  | 'arms'
  | 'core'
  | 'cardio'
  | 'full_body'
  | 'stretching'

export type ExerciseCategory =
  | 'strength'
  | 'cardio'
  | 'flexibility'
  | 'plyometric'
  | 'compound'
  | 'isolation'

export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

export type ThemeMode = 'light' | 'dark' | 'system'

export type UnitSystem = 'metric' | 'imperial'

export type WorkoutStatus = 'scheduled' | 'completed' | 'skipped' | 'missed' | 'rest'

export interface UserProfile {
  uid: string
  name: string
  email: string
  username: string
  nameLower?: string
  searchTokens?: string[]
  photoURL: string | null
  createdAt: string
  updatedAt: string
}

export interface UserPreferences {
  age: number
  gender: Gender
  height: number
  weight: number
  bodyFat?: number
  goal: FitnessGoal
  experience: ExperienceLevel
  location: WorkoutLocation
  equipment: Equipment[]
  workoutDays: DayOfWeek[]
  workoutFrequency: number
  maxWorkoutTime: number
  goalTimeline: number
  injuries: Injury[]
  deskJob: boolean
  dailySteps: number
  sleepHours: number
  stressLevel: number
  theme: ThemeMode
  unitSystem: UnitSystem
  onboardingCompleted: boolean
}

export interface Exercise {
  id: string
  name: string
  primaryMuscle: MuscleGroup
  secondaryMuscle: MuscleGroup[]
  category: ExerciseCategory
  difficulty: Difficulty
  equipment: Equipment[]
  estimatedDuration: number
  sets: number
  reps: string
  restTime: number
  caloriesEstimate: number
  description: string
  tips: string[]
  commonMistakes: string[]
  safetyNotes: string[]
  youtubeVideoId: string
}

export interface WorkoutExercise {
  exerciseId: string
  sets: number
  reps: string
  restTime: number
  completed: boolean
  skipped: boolean
}

export interface WorkoutDay {
  id: string
  planId: string
  userId: string
  date: string
  dayOfWeek: DayOfWeek
  muscleGroup: MuscleGroup
  workoutType: string
  exercises: WorkoutExercise[]
  estimatedDuration: number
  caloriesEstimate: number
  status: WorkoutStatus
  weekNumber: number
  dayNumber: number
  completedAt?: string
  actualDuration?: number
}

export interface WorkoutPlan {
  id: string
  userId: string
  goal: FitnessGoal
  experience: ExperienceLevel
  timeline: number
  frequency: number
  startDate: string
  endDate: string
  currentWeek: number
  split: string[]
  createdAt: string
  updatedAt: string
}

export interface WorkoutHistoryEntry {
  id: string
  userId: string
  workoutDayId: string
  date: string
  exercisesCompleted: number
  exercisesSkipped: number
  totalExercises: number
  duration: number
  calories: number
  completionPercent: number
  skippedExercises: string[]
  completedAt: string
  notes?: string
}

export interface WeightEntry {
  id: string
  userId: string
  weight: number
  date: string
  note?: string
}

export interface MeasurementEntry {
  id: string
  userId: string
  waist?: number
  chest?: number
  hip?: number
  arms?: number
  thighs?: number
  date: string
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  requirement: number
  type:
    | 'workouts'
    | 'streak'
    | 'exercises'
    | 'calories'
    | 'goal'
    | 'first'
    | 'social'
    | 'challenge'
    | 'leaderboard'
}

export * from './social'
export * from './gamification'

export interface UserAchievement {
  id: string
  userId: string
  achievementId: string
  unlockedAt: string
}

export interface OnboardingData {
  age: number
  gender: Gender
  height: number
  weight: number
  bodyFat?: number
  goal: FitnessGoal
  experience: ExperienceLevel
  location: WorkoutLocation
  equipment: Equipment[]
  workoutDays: DayOfWeek[]
  workoutFrequency: number
  maxWorkoutTime: number
  goalTimeline: number
  injuries: Injury[]
  deskJob: boolean
  dailySteps: number
  sleepHours: number
  stressLevel: number
}

export interface WorkoutSession {
  workoutDayId: string
  currentExerciseIndex: number
  startedAt: string
  exercises: WorkoutExercise[]
}
