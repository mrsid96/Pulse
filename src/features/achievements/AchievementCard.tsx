import { Lock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/utils/cn'
import type { Achievement, UserAchievement } from '@/types'

interface AchievementCardProps {
  achievement: Achievement
  userAchievement?: UserAchievement
}

export function AchievementCard({ achievement, userAchievement }: AchievementCardProps) {
  const isUnlocked = Boolean(userAchievement)

  return (
    <Card
      className={cn(
        'transition-all',
        isUnlocked ? 'border-primary/40 bg-primary/5' : 'border-border bg-muted/20',
      )}
    >
      <CardContent className="flex items-center gap-4 p-4">
        <div
          className={cn(
            'relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl',
            isUnlocked ? 'bg-primary/15' : 'bg-muted',
          )}
        >
          <span className={cn(!isUnlocked && 'opacity-30 blur-[1px]')}>{achievement.icon}</span>
          {!isUnlocked && (
            <Lock className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-background p-0.5 text-muted-foreground" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className={cn('font-semibold', !isUnlocked && 'text-muted-foreground')}>{achievement.name}</p>
          <p className="text-sm text-muted-foreground">{achievement.description}</p>
          {isUnlocked && userAchievement && (
            <p className="mt-1 text-xs text-success">
              Unlocked {new Date(userAchievement.unlockedAt).toLocaleDateString()}
            </p>
          )}
          {!isUnlocked && (
            <p className="mt-1 text-xs text-muted-foreground">Locked</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
