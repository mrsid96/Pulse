import type {
  DayOfWeek,
  FitnessGoal,
  ExperienceLevel,
  Equipment,
  Injury,
  MuscleGroup,
} from '@/types'

export const APP_NAME = 'Pulse'

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]

export const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

export const GOAL_OPTIONS: { value: FitnessGoal; label: string; description: string }[] = [
  { value: 'lose_weight', label: 'Lose Weight', description: 'Burn calories and shed pounds' },
  { value: 'lose_fat', label: 'Lose Fat', description: 'Reduce body fat while preserving muscle' },
  { value: 'gain_muscle', label: 'Gain Muscle', description: 'Build lean muscle mass' },
  { value: 'body_recomposition', label: 'Body Recomposition', description: 'Lose fat and gain muscle simultaneously' },
  { value: 'general_fitness', label: 'General Fitness', description: 'Improve overall health and endurance' },
  { value: 'strength', label: 'Strength', description: 'Maximize strength and power' },
]

export const EXPERIENCE_OPTIONS: { value: ExperienceLevel; label: string }[] = [
  { value: 'never_exercised', label: 'Never Exercised' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
]

export const EQUIPMENT_OPTIONS: { value: Equipment; label: string }[] = [
  { value: 'none', label: 'None (Bodyweight)' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'resistance_bands', label: 'Resistance Bands' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'pull_up_bar', label: 'Pull-up Bar' },
  { value: 'bench', label: 'Bench' },
  { value: 'full_gym', label: 'Full Gym' },
]

export const INJURY_OPTIONS: { value: Injury; label: string }[] = [
  { value: 'shoulder', label: 'Shoulder' },
  { value: 'knee', label: 'Knee' },
  { value: 'back', label: 'Back' },
  { value: 'wrist', label: 'Wrist' },
  { value: 'neck', label: 'Neck' },
  { value: 'none', label: 'None' },
]

export const WORKOUT_TIME_OPTIONS = [20, 30, 45, 60, 75, 90]

export const TIMELINE_OPTIONS = [30, 60, 90, 120]

export const MUSCLE_ROTATION: MuscleGroup[] = [
  'chest',
  'back',
  'legs',
  'shoulders',
  'arms',
  'core',
  'cardio',
]

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'chest',
  'back',
  'legs',
  'shoulders',
  'arms',
  'core',
  'cardio',
  'full_body',
  'stretching',
]

export const WORKOUT_SPLITS: Record<number, string[]> = {
  2: ['Full Body', 'Full Body'],
  3: ['Push', 'Pull', 'Legs'],
  4: ['Upper', 'Lower', 'Push', 'Pull'],
  5: ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms'],
  6: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'],
  7: ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Cardio', 'Stretching'],
}

export const SPLIT_MUSCLES: Record<string, MuscleGroup[]> = {
  'Full Body': ['full_body'],
  Push: ['chest', 'shoulders', 'arms'],
  Pull: ['back', 'arms'],
  Legs: ['legs', 'core'],
  Upper: ['chest', 'back', 'shoulders', 'arms'],
  Lower: ['legs', 'core'],
  Chest: ['chest'],
  Back: ['back'],
  Shoulders: ['shoulders'],
  Arms: ['arms'],
  Cardio: ['cardio'],
  Stretching: ['stretching'],
}

export { ACHIEVEMENTS } from './achievements'

export const MOTIVATIONAL_QUOTES = [
  'The only bad workout is the one that didn\'t happen.',
  'Your body can stand almost anything. It\'s your mind you have to convince.',
  'Success starts with self-discipline.',
  'Don\'t wish for it. Work for it.',
  'The pain you feel today will be the strength you feel tomorrow.',
  'Push yourself because no one else is going to do it for you.',
  'Great things never come from comfort zones.',
  'Sweat is just fat crying.',
  'Make yourself proud.',
  'One more rep. One more set. One more day.',
]

export const INJURY_EXERCISE_BLACKLIST: Record<Injury, string[]> = {
  shoulder: ['overhead-press', 'lateral-raise', 'upright-row', 'behind-neck-press'],
  knee: ['jump-squat', 'box-jump', 'deep-lunge', 'leg-extension-heavy'],
  back: ['deadlift-heavy', 'good-morning', 'back-extension-heavy'],
  wrist: ['push-up-diamond', 'front-squat', 'barbell-curl-heavy'],
  neck: ['neck-bridge', 'behind-neck-press'],
  none: [],
}
