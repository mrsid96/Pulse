import type { Achievement } from '@/types'

const ICONS = ['🏃', '🔥', '💪', '💯', '⚡', '🎯', '🏆', '👑', '⭐', '🌟', '💎', '🥇', '🥈', '🥉', '🎖️', '🏅', '🚀', '📈', '📊', '❤️']

function generateAchievements(): Achievement[] {
  const list: Achievement[] = []

  list.push({ id: 'first_workout', name: 'First Steps', description: 'Complete your first workout', icon: '🏃', requirement: 1, type: 'first' })

  const workoutMilestones = [1, 3, 5, 10, 15, 25, 50, 75, 100, 150, 200, 300, 500]
  workoutMilestones.forEach((n, i) => {
    list.push({
      id: `workouts_${n}`,
      name: n === 1 ? 'First Workout' : `${n} Workouts`,
      description: `Complete ${n} workout${n > 1 ? 's' : ''}`,
      icon: ICONS[i % ICONS.length],
      requirement: n,
      type: 'workouts',
    })
  })

  const streakMilestones = [3, 7, 14, 21, 30, 45, 60, 90, 100, 180, 365]
  streakMilestones.forEach((n, i) => {
    list.push({
      id: `streak_${n}`,
      name: `${n}-Day Streak`,
      description: `Maintain a ${n}-day workout streak`,
      icon: ICONS[(i + 2) % ICONS.length],
      requirement: n,
      type: 'streak',
    })
  })

  const exerciseMilestones = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000]
  exerciseMilestones.forEach((n, i) => {
    list.push({
      id: `exercises_${n}`,
      name: n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K Exercises` : `${n} Exercises`,
      description: `Complete ${n.toLocaleString()} exercises`,
      icon: ICONS[(i + 4) % ICONS.length],
      requirement: n,
      type: 'exercises',
    })
  })

  const calorieMilestones = [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000]
  calorieMilestones.forEach((n, i) => {
    list.push({
      id: `calories_${n}`,
      name: n >= 1000 ? `${n / 1000}K Calories` : `${n} Calories`,
      description: `Burn ${n.toLocaleString()} total calories`,
      icon: ICONS[(i + 6) % ICONS.length],
      requirement: n,
      type: 'calories',
    })
  })

  const goalMilestones = [1]
  goalMilestones.forEach(() => {
    list.push({ id: 'goal_complete', name: 'Goal Achieved', description: 'Complete your fitness goal timeline', icon: '👑', requirement: 1, type: 'goal' })
  })

  const socialAchievements = [
    { id: 'first_friend', name: 'Social Butterfly', description: 'Add your first friend', icon: '🤝', requirement: 1, type: 'social' as const },
    { id: 'first_challenge', name: 'Challenger', description: 'Complete your first challenge', icon: '⚔️', requirement: 1, type: 'challenge' as const },
    { id: 'seven_friends', name: 'Squad Goals', description: 'Add 7 friends', icon: '👥', requirement: 7, type: 'social' as const },
    { id: 'top_leaderboard', name: 'Top of the Board', description: 'Reach #1 on the friends leaderboard', icon: '🏆', requirement: 1, type: 'leaderboard' as const },
    { id: 'first_monthly_win', name: 'Monthly Champion', description: 'Win the monthly leaderboard', icon: '🥇', requirement: 1, type: 'leaderboard' as const },
  ]
  list.push(...socialAchievements)

  // Pad to 100 with progressive combo milestones
  let counter = list.length
  const extras = [
    { type: 'workouts' as const, reqs: [2, 4, 6, 8, 12, 20, 35, 40, 60, 80, 120, 250, 400, 600, 800] },
    { type: 'streak' as const, reqs: [2, 4, 5, 6, 8, 10, 12, 15, 20, 25, 40, 50, 75, 120, 150, 200, 250, 300] },
    { type: 'exercises' as const, reqs: [15, 30, 75, 150, 300, 750, 1500, 3000, 7500] },
    { type: 'calories' as const, reqs: [250, 750, 1500, 3000, 7500, 15000, 30000, 75000] },
  ]

  for (const group of extras) {
    for (const req of group.reqs) {
      if (counter >= 100) break
      const id = `${group.type}_${req}_x`
      if (list.some((a) => a.id === id)) continue
      list.push({
        id,
        name: `${req} ${group.type === 'workouts' ? 'Workouts' : group.type === 'streak' ? 'Day Streak' : group.type === 'exercises' ? 'Exercises' : 'Calories'}`,
        description: `Reach ${req.toLocaleString()} ${group.type}`,
        icon: ICONS[counter % ICONS.length],
        requirement: req,
        type: group.type,
      })
      counter++
    }
  }

  return list.slice(0, 100)
}

export const ACHIEVEMENTS: Achievement[] = generateAchievements()
