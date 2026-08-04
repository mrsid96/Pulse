import { Progress } from '@/components/ui/progress'
import { getXPToNextLevel } from '@/services/gamification/xp'

interface XPBarProps {
  xp: number
  level: number
  showLabel?: boolean
}

export function XPBar({ xp, level, showLabel = true }: XPBarProps) {
  const { current, needed, progress } = getXPToNextLevel(xp)

  return (
    <div className="space-y-1">
      {showLabel && (
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Level {level}</span>
          <span>{current} / {needed} XP</span>
        </div>
      )}
      <Progress value={progress} />
    </div>
  )
}
