import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/features/auth/AuthContext'
import { getWorkoutHistory } from '@/services/firestore'
import { formatDuration } from '@/utils/format'
import type { WorkoutHistoryEntry } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function StatisticsPage() {
  const { user, loading: authLoading } = useAuth()
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setLoading(false)
      return
    }

    let cancelled = false

    getWorkoutHistory(user.uid)
      .then((h) => { if (!cancelled) setHistory(h) })
      .catch(console.error)
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [user, authLoading])

  if (authLoading || loading) return <PageSkeleton />

  const totalWorkouts = history.length
  const totalHours = history.reduce((s, h) => s + h.duration, 0)
  const totalCalories = history.reduce((s, h) => s + h.calories, 0)
  const avgDuration = totalWorkouts > 0 ? Math.round(totalHours / totalWorkouts) : 0
  const avgCompletion = totalWorkouts > 0
    ? Math.round(history.reduce((s, h) => s + h.completionPercent, 0) / totalWorkouts)
    : 0

  const weeklyData = getWeeklyData(history)
  const hasWorkoutData = totalWorkouts > 0

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Statistics</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Workouts', value: totalWorkouts },
          { label: 'Total Hours', value: formatDuration(totalHours) },
          { label: 'Calories Burned', value: totalCalories.toLocaleString() },
          { label: 'Avg Duration', value: formatDuration(avgDuration) },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {!hasWorkoutData ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            Complete your first workout to see statistics and charts.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Weekly Activity</CardTitle></CardHeader>
            <CardContent>
              {weeklyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="week" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip />
                    <Bar dataKey="workouts" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-12 text-center text-muted-foreground">Not enough data yet</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Muscles Worked</CardTitle></CardHeader>
            <CardContent>
              <p className="py-12 text-center text-muted-foreground">
                Muscle breakdown will appear after you complete workouts with tracked exercises.
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardContent className="flex items-center justify-between p-4">
          <div>
            <p className="text-sm text-muted-foreground">Workout Consistency</p>
            <p className="text-2xl font-bold">{avgCompletion}%</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Exercises Completed</p>
            <p className="text-2xl font-bold">
              {history.reduce((s, h) => s + h.exercisesCompleted, 0)}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function getWeeklyData(history: WorkoutHistoryEntry[]) {
  const weeks: Record<string, number> = {}
  history.forEach((h) => {
    const d = new Date(h.date)
    const weekStart = new Date(d)
    weekStart.setDate(d.getDate() - d.getDay() + 1)
    const key = weekStart.toISOString().slice(0, 10)
    weeks[key] = (weeks[key] || 0) + 1
  })
  return Object.entries(weeks)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([week, workouts]) => ({
      week: new Date(week).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      workouts,
    }))
}
