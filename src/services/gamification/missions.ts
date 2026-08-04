import type { DailyMission, WeeklyChallenge, MissionType } from '@/types/gamification'
import { toISODate } from '@/utils/format'

const DAILY_MISSION_POOL: { type: MissionType; title: string; description: string; target: number; xpReward: number }[] = [
  { type: 'workout', title: 'Complete a Workout', description: 'Finish one workout today', target: 1, xpReward: 75 },
  { type: 'hydration', title: 'Stay Hydrated', description: 'Drink 3L of water', target: 3, xpReward: 75 },
  { type: 'steps', title: 'Daily Steps', description: 'Walk 8,000 steps', target: 8000, xpReward: 75 },
  { type: 'stretching', title: 'Stretch It Out', description: 'Complete a stretching session', target: 1, xpReward: 75 },
  { type: 'weight_update', title: 'Track Weight', description: 'Log your weight today', target: 1, xpReward: 75 },
  { type: 'log_progress', title: 'Log Progress', description: 'Update your body measurements', target: 1, xpReward: 75 },
]

const WEEKLY_CHALLENGE_POOL: { type: WeeklyChallenge['type']; title: string; description: string; target: number; xpReward: number }[] = [
  { type: 'workouts', title: 'Workout Warrior', description: 'Complete 4 workouts this week', target: 4, xpReward: 500 },
  { type: 'minutes', title: 'Time Crusher', description: 'Exercise for 200 minutes', target: 200, xpReward: 500 },
  { type: 'calories', title: 'Calorie Burner', description: 'Burn 2,500 calories', target: 2500, xpReward: 500 },
  { type: 'complete_all', title: 'Perfect Week', description: 'Complete all scheduled workouts', target: 1, xpReward: 500 },
]

function seededRandom(seed: string): () => number {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i)
    hash |= 0
  }
  return () => {
    hash = (hash * 1103515245 + 12345) & 0x7fffffff
    return hash / 0x7fffffff
  }
}

function getWeekStart(date = new Date()): string {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return toISODate(d)
}

export function generateDailyMissions(userId: string, date = toISODate()): DailyMission[] {
  const rng = seededRandom(`${userId}_${date}`)
  const shuffled = [...DAILY_MISSION_POOL].sort(() => rng() - 0.5)
  return shuffled.slice(0, 3).map((m, i) => ({
    id: `${userId}_${date}_${i}`,
    userId,
    date,
    type: m.type,
    title: m.title,
    description: m.description,
    target: m.target,
    progress: 0,
    xpReward: m.xpReward,
    completed: false,
  }))
}

export function generateWeeklyChallenge(userId: string, date = new Date()): WeeklyChallenge {
  const weekStart = getWeekStart(date)
  const rng = seededRandom(`${userId}_week_${weekStart}`)
  const idx = Math.floor(rng() * WEEKLY_CHALLENGE_POOL.length)
  const challenge = WEEKLY_CHALLENGE_POOL[idx]
  return {
    id: `${userId}_${weekStart}`,
    userId,
    weekStart,
    title: challenge.title,
    description: challenge.description,
    type: challenge.type,
    target: challenge.target,
    progress: 0,
    xpReward: challenge.xpReward,
    completed: false,
  }
}

export { getWeekStart }
