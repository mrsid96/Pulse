import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { DailyMission } from '@/types/gamification'

interface MissionCardProps {
  mission: DailyMission
}

export function MissionCard({ mission }: MissionCardProps) {
  const progress = mission.target > 0 ? Math.min(100, (mission.progress / mission.target) * 100) : 0

  return (
    <Card className={mission.completed ? 'border-green-500/30 bg-green-500/5' : ''}>
      <CardContent className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-sm">{mission.title}</h3>
          {mission.completed ? (
            <Badge variant="success">Done</Badge>
          ) : (
            <Badge variant="default">+{mission.xpReward} XP</Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{mission.description}</p>
        <Progress value={progress} />
        <p className="text-xs text-muted-foreground text-right">
          {mission.progress} / {mission.target}
        </p>
      </CardContent>
    </Card>
  )
}
