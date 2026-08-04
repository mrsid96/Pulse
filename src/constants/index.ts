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
  'Discipline is choosing between what you want now and what you want most.',
  'The hardest lift is lifting your butt off the couch.',
  'You don\'t have to be extreme, just consistent.',
  'Small progress is still progress.',
  'Your only limit is you.',
  'Fall in love with taking care of yourself.',
  'Strength doesn\'t come from what you can do — it comes from overcoming what you thought you couldn\'t.',
  'Wake up with determination. Go to bed with satisfaction.',
  'Be stronger than your excuses.',
  'The difference between try and triumph is a little umph.',
  'Train like a beast, look like a beauty.',
  'Sore today, strong tomorrow.',
  'Don\'t stop when you\'re tired. Stop when you\'re done.',
  'Your future self is watching you right now through memories.',
  'Every workout counts. Every rep matters.',
  'Champions train, losers complain.',
  'Fitness is not about being better than someone else. It\'s about being better than you used to be.',
  'The body achieves what the mind believes.',
  'No pain, no gain. Shut up and train.',
  'Motivation gets you started. Habit keeps you going.',
  'You are one workout away from a good mood.',
  'Respect your body. It\'s the only one you get.',
  'Hustle for that muscle.',
  'Believe in yourself and all that you are.',
  'It never gets easier. You just get stronger.',
  'Today I will do what others won\'t, so tomorrow I can do what others can\'t.',
  'The only person you should try to be better than is the person you were yesterday.',
  'Excuses don\'t burn calories.',
  'When you feel like quitting, think about why you started.',
  'A one-hour workout is 4% of your day. No excuses.',
  'Strive for progress, not perfection.',
  'Your health is an investment, not an expense.',
  'The only bad workout is the one that didn\'t happen — so show up.',
  'Dream big. Start small. Act now.',
  'Consistency beats intensity every single time.',
  'You didn\'t come this far to only come this far.',
  'Be proud of how hard you\'re trying.',
  'Rest days are earned, not given.',
  'Strong is the new beautiful.',
  'Lift heavy. Live light.',
]

const SHOWN_QUOTES_KEY = 'pulse_shown_quotes'

export function getMotivationalQuote(): string {
  const shown: number[] = JSON.parse(localStorage.getItem(SHOWN_QUOTES_KEY) || '[]')
  const available = MOTIVATIONAL_QUOTES.map((_, i) => i).filter((i) => !shown.includes(i))

  const pool = available.length > 0 ? available : MOTIVATIONAL_QUOTES.map((_, i) => i)
  const pick = pool[Math.floor(Math.random() * pool.length)]

  const updated = available.length > 0 ? [...shown, pick] : [pick]
  localStorage.setItem(SHOWN_QUOTES_KEY, JSON.stringify(updated))

  return MOTIVATIONAL_QUOTES[pick]
}

export const INJURY_EXERCISE_BLACKLIST: Record<Injury, string[]> = {
  shoulder: ['overhead-press', 'lateral-raise', 'upright-row', 'behind-neck-press'],
  knee: ['jump-squat', 'box-jump', 'deep-lunge', 'leg-extension-heavy'],
  back: ['deadlift-heavy', 'good-morning', 'back-extension-heavy'],
  wrist: ['push-up-diamond', 'front-squat', 'barbell-curl-heavy'],
  neck: ['neck-bridge', 'behind-neck-press'],
  none: [],
}
