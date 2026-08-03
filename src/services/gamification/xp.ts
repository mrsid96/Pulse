import { XP_REWARDS } from '@/types/gamification'

const LEVEL_THRESHOLDS = [0, 500, 1200, 2100, 3200, 4500, 6000, 7700, 9600, 11700, 14000]

export function getLevelForXP(xp: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1
  }
  return 1
}

export function getXPForLevel(level: number): number {
  if (level <= 1) return 0
  if (level <= LEVEL_THRESHOLDS.length) return LEVEL_THRESHOLDS[level - 1]
  const last = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]
  const prev = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 2]
  const increment = last - prev
  return last + (level - LEVEL_THRESHOLDS.length) * increment
}

export function getXPToNextLevel(xp: number): { current: number; needed: number; progress: number } {
  const level = getLevelForXP(xp)
  const currentLevelXP = getXPForLevel(level)
  const nextLevelXP = getXPForLevel(level + 1)
  const progress = nextLevelXP > currentLevelXP
    ? ((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100
    : 100
  return {
    current: xp - currentLevelXP,
    needed: nextLevelXP - currentLevelXP,
    progress: Math.min(100, Math.max(0, progress)),
  }
}

export function awardXP(currentXP: number, event: keyof typeof XP_REWARDS): { newXP: number; newLevel: number; leveledUp: boolean } {
  const oldLevel = getLevelForXP(currentXP)
  const newXP = currentXP + XP_REWARDS[event]
  const newLevel = getLevelForXP(newXP)
  return { newXP, newLevel, leveledUp: newLevel > oldLevel }
}

export { XP_REWARDS }
