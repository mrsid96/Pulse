import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/features/auth/AuthContext'
import { getWorkoutHistory } from '@/services/firestore'
import { getUserStats } from '@/services/firestore/users'
import { getFriendCount } from '@/services/firestore/friends'
import { getFriendIds } from '@/services/firestore/friends'
import { getUserProfilesByIds } from '@/services/firestore/users'
import { buildLeaderboard } from '@/services/leaderboard'
import type { UserStats } from '@/types/gamification'
import { formatDuration } from '@/utils/format'
import type { WorkoutHistoryEntry } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function StatisticsPage() {
  const { user, loading: authLoading } = useAuth()
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const [rank, setRank] = useState<number | null>(null)
  const [friendCount, setFriendCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      try {
        const h = await getWorkoutHistory(user!.uid)
        if (!cancelled) setHistory(h)
        const s = await getUserStats(user!.uid)
        if (!cancelled) setStats(s)
        const fc = await getFriendCount(user!.uid)
        if (!cancelled) setFriendCount(fc)

        const friendIds = await getFriendIds(user!.uid)
        const allIds = [user!.uid, ...friendIds]
        const profiles = await getUserProfilesByIds(allIds)
        const statsMap = new Map<string, UserStats>()
        const historyMap = new Map<string, WorkoutHistoryEntry[]>()
        await Promise.all(allIds.map(async (id) => {
          statsMap.set(id, await getUserStats(id))
          historyMap.set(id, id === user!.uid ? h : await getWorkoutHistory(id))
        }))
        const board = buildLeaderboard(allIds, profiles, statsMap, historyMap, 'weekly', user!.uid)
        const myRank = board.find((e) => e.userId === user!.uid)?.rank
        if (!cancelled) setRank(myRank ?? null)
      } catch (err) {
        console.error(err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()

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

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'XP', value: stats.xp },
            { label: 'Level', value: stats.level },
            { label: 'Friends', value: friendCount },
            { label: 'Leaderboard Rank', value: rank ? `#${rank}` : '—' },
            { label: 'Challenges Won', value: stats.challengesWon },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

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
