import { useEffect, useState } from 'react'
import { Grid3x3 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Heatmap } from '@/components/gamification/Heatmap'
import { useAuth } from '@/features/auth/AuthContext'
import { getWorkoutHistory, getActiveWorkoutPlan, getWorkoutDays } from '@/services/firestore'
import { getHeatmapData } from '@/services/gamification/summary'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function HeatmapPage() {
  const { user } = useAuth()
  const [heatmapData, setHeatmapData] = useState<ReturnType<typeof getHeatmapData>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    async function load() {
      try {
        const history = await getWorkoutHistory(user!.uid)
        const plan = await getActiveWorkoutPlan(user!.uid)
        const days = plan ? await getWorkoutDays(plan.id, user!.uid) : []
        setHeatmapData(getHeatmapData(history, days))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (loading) return <PageSkeleton />

  const completed = heatmapData.filter((d) => d.status === 'completed').length

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Grid3x3 className="h-6 w-6" /> Activity Heatmap
        </h1>
        <p className="text-muted-foreground">{completed} workouts in the last 12 weeks</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Workout Activity</CardTitle></CardHeader>
        <CardContent>
          <Heatmap data={heatmapData} weeks={12} />
        </CardContent>
      </Card>
    </div>
  )
}
