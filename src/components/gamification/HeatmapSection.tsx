import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Heatmap } from '@/components/gamification/Heatmap'
import { getHeatmapData } from '@/services/gamification/summary'
import type { WorkoutHistoryEntry, WorkoutDay } from '@/types'

interface HeatmapSectionProps {
  history: WorkoutHistoryEntry[]
  days: WorkoutDay[]
}

export function HeatmapSection({ history, days }: HeatmapSectionProps) {
  const heatmapData = getHeatmapData(history, days)
  const completed = heatmapData.filter((d) => d.status === 'completed').length

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Heatmap</CardTitle>
        <p className="text-sm text-muted-foreground">{completed} workouts in the last 12 weeks</p>
      </CardHeader>
      <CardContent>
        <Heatmap data={heatmapData} weeks={12} />
      </CardContent>
    </Card>
  )
}
