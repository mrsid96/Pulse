import { useEffect, useState } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import {
  getWorkoutHistory, getWeightHistory, addWeightEntry, getMeasurements, addMeasurement,
} from '@/services/firestore'
import { getUserStats } from '@/services/firestore/users'
import { getFriendCount, getFriendIds } from '@/services/firestore/friends'
import { getUserProfilesByIds } from '@/services/firestore/users'
import { buildLeaderboard } from '@/services/leaderboard'
import { onWeightUpdated } from '@/services/gamification/events'
import { formatDate, formatDuration, toISODate } from '@/utils/format'
import type { WeightEntry, MeasurementEntry, WorkoutHistoryEntry } from '@/types'
import type { UserStats } from '@/types/gamification'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function ProgressPage() {
  const { user, loading: authLoading } = useAuth()
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const [rank, setRank] = useState<number | null>(null)
  const [friendCount, setFriendCount] = useState(0)
  const [weights, setWeights] = useState<WeightEntry[]>([])
  const [measurements, setMeasurements] = useState<MeasurementEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [newWeight, setNewWeight] = useState('')
  const [newMeasurement, setNewMeasurement] = useState({ waist: '', chest: '', hip: '', arms: '', thighs: '' })

  useEffect(() => {
    if (authLoading) return
    if (!user) { setLoading(false); return }

    let cancelled = false
    async function load() {
      try {
        const [h, w, m, s, fc] = await Promise.all([
          getWorkoutHistory(user!.uid),
          getWeightHistory(user!.uid),
          getMeasurements(user!.uid),
          getUserStats(user!.uid),
          getFriendCount(user!.uid),
        ])
        if (cancelled) return
        setHistory(h)
        setWeights(w)
        setMeasurements(m)
        setStats(s)
        setFriendCount(fc)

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
        if (!cancelled) setRank(board.find((e) => e.userId === user!.uid)?.rank ?? null)
      } catch (err) {
        console.error(err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [user, authLoading])

  async function handleAddWeight() {
    if (!user || !newWeight) return
    const entry: WeightEntry = {
      id: `weight_${Date.now()}`,
      userId: user.uid,
      weight: parseFloat(newWeight),
      date: toISODate(),
    }
    await addWeightEntry(entry)
    await onWeightUpdated(user.uid)
    setWeights([entry, ...weights])
    setNewWeight('')
  }

  async function handleAddMeasurement() {
    if (!user) return
    const entry: MeasurementEntry = {
      id: `measure_${Date.now()}`,
      userId: user.uid,
      date: toISODate(),
      waist: newMeasurement.waist ? parseFloat(newMeasurement.waist) : undefined,
      chest: newMeasurement.chest ? parseFloat(newMeasurement.chest) : undefined,
      hip: newMeasurement.hip ? parseFloat(newMeasurement.hip) : undefined,
      arms: newMeasurement.arms ? parseFloat(newMeasurement.arms) : undefined,
      thighs: newMeasurement.thighs ? parseFloat(newMeasurement.thighs) : undefined,
    }
    await addMeasurement(entry)
    setMeasurements([entry, ...measurements])
    setNewMeasurement({ waist: '', chest: '', hip: '', arms: '', thighs: '' })
  }

  if (authLoading || loading) return <PageSkeleton />

  const totalWorkouts = history.length
  const totalHours = history.reduce((s, h) => s + h.duration, 0)
  const totalCalories = history.reduce((s, h) => s + h.calories, 0)
  const avgDuration = totalWorkouts > 0 ? Math.round(totalHours / totalWorkouts) : 0
  const avgCompletion = totalWorkouts > 0
    ? Math.round(history.reduce((s, h) => s + h.completionPercent, 0) / totalWorkouts)
    : 0
  const weeklyData = getWeeklyData(history)
  const chartData = [...weights].reverse().map((w) => ({
    date: formatDate(w.date, 'MMM d'),
    weight: w.weight,
  }))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Progress & Stats</h1>
        <p className="text-muted-foreground">Your fitness statistics and body measurements</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Statistics</h2>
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'XP', value: stats.xp },
              { label: 'Level', value: stats.level },
              { label: 'Friends', value: friendCount },
              { label: 'Rank', value: rank ? `#${rank}` : '—' },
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

        {totalWorkouts > 0 && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Weekly Activity</CardTitle></CardHeader>
              <CardContent>
                {weeklyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="week" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip />
                      <Bar dataKey="workouts" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="py-8 text-center text-muted-foreground">Not enough data yet</p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center justify-between p-4 mt-6">
                <div>
                  <p className="text-sm text-muted-foreground">Consistency</p>
                  <p className="text-2xl font-bold">{avgCompletion}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Exercises Done</p>
                  <p className="text-2xl font-bold">{history.reduce((s, h) => s + h.exercisesCompleted, 0)}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </section>

      <section className="space-y-4 border-t border-border pt-8">
        <h2 className="text-lg font-semibold">Log Progress</h2>

        <Card>
          <CardHeader><CardTitle>Weight</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input type="number" placeholder="Weight (kg)" value={newWeight} onChange={(e) => setNewWeight(e.target.value)} />
              <Button onClick={handleAddWeight}>Log</Button>
            </div>
            {chartData.length > 0 && (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis domain={['dataMin - 2', 'dataMax + 2']} className="text-xs" />
                  <Tooltip />
                  <Line type="monotone" dataKey="weight" stroke="hsl(var(--color-primary))" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Body Measurements</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              {(['waist', 'chest', 'hip', 'arms', 'thighs'] as const).map((field) => (
                <div key={field}>
                  <label className="text-xs font-medium capitalize">{field} (cm)</label>
                  <Input
                    type="number"
                    value={newMeasurement[field]}
                    onChange={(e) => setNewMeasurement({ ...newMeasurement, [field]: e.target.value })}
                  />
                </div>
              ))}
            </div>
            <Button onClick={handleAddMeasurement}>Save Measurements</Button>
            {measurements.length > 0 && (
              <div className="mt-4 space-y-2">
                {measurements.slice(0, 5).map((m) => (
                  <div key={m.id} className="flex justify-between rounded-lg border border-border p-3 text-sm">
                    <span className="text-muted-foreground">{formatDate(m.date)}</span>
                    <div className="flex gap-4">
                      {m.waist && <span>W: {m.waist}</span>}
                      {m.chest && <span>C: {m.chest}</span>}
                      {m.hip && <span>H: {m.hip}</span>}
                      {m.arms && <span>A: {m.arms}</span>}
                      {m.thighs && <span>T: {m.thighs}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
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
