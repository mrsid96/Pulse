import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Flame, Target, Clock, Trophy, ChevronRight, Dumbbell } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { getActiveWorkoutPlan, getWorkoutDays, getWorkoutHistory } from '@/services/firestore'
import { MOTIVATIONAL_QUOTES } from '@/constants'
import { formatDate, formatDuration, getDaysRemaining, toISODate, capitalize } from '@/utils/format'
import type { WorkoutPlan, WorkoutDay, WorkoutHistoryEntry } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function DashboardPage() {
  const { user, preferences, loading: authLoading } = useAuth()
  const [plan, setPlan] = useState<WorkoutPlan | null>(null)
  const [days, setDays] = useState<WorkoutDay[]>([])
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const quote = MOTIVATIONAL_QUOTES[new Date().getDate() % MOTIVATIONAL_QUOTES.length]

  useEffect(() => {
    if (authLoading) return

    const uid = user?.uid
    if (!uid) {
      setLoading(false)
      return
    }

    let cancelled = false

    const userId = uid
    async function load() {
      try {
        const p = await getActiveWorkoutPlan(userId)
        if (cancelled) return
        if (p?.id) {
          setPlan(p)
          const d = await getWorkoutDays(p.id, userId)
          if (!cancelled) setDays(d)
        }
        const h = await getWorkoutHistory(userId)
        if (!cancelled) setHistory(h)
      } catch (err) {
        console.error(err)
        if (!cancelled) setError('Failed to load dashboard data.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => { cancelled = true }
  }, [user, authLoading])

  if (authLoading || loading) return <PageSkeleton />

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <p className="text-muted-foreground">{error}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    )
  }

  const today = toISODate()
  const todayWorkout = days.find((d) => d.date === today)
  const upcoming = days.find((d) => d.status === 'scheduled' && d.date >= today)
  const completed = days.filter((d) => d.status === 'completed').length
  const total = days.length
  const completionPercent = total > 0 ? Math.round((completed / total) * 100) : 0

  const streak = calculateStreak(history)
  const longestStreak = calculateLongestStreak(history)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome back, {user?.displayName?.split(' ')[0] || 'Athlete'}
        </h1>
        <p className="text-muted-foreground italic">"{quote}"</p>
      </div>

      {!plan && (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">No workout plan found. Complete onboarding to generate your plan.</p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Flame, label: 'Current Streak', value: `${streak} days`, color: 'text-orange-500' },
          { icon: Trophy, label: 'Longest Streak', value: `${longestStreak} days`, color: 'text-yellow-500' },
          { icon: Target, label: 'Completion', value: `${completionPercent}%`, color: 'text-primary' },
          { icon: Clock, label: 'Days Left', value: plan ? `${getDaysRemaining(plan.endDate)}` : '—', color: 'text-green-500' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <stat.icon className={`h-8 w-8 ${stat.color}`} />
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-xl font-bold">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {todayWorkout && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today's Workout</CardTitle>
              <p className="text-sm text-muted-foreground">
                {capitalize(todayWorkout.workoutType)} · {formatDuration(todayWorkout.estimatedDuration)}
              </p>
            </div>
            <Badge variant={todayWorkout.status === 'completed' ? 'success' : 'default'}>
              {todayWorkout.status}
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm">{todayWorkout.exercises.length} exercises · ~{todayWorkout.caloriesEstimate} cal</p>
            {todayWorkout.status !== 'completed' && (
              <Link to={`/workout/${todayWorkout.id}`}>
                <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground cursor-pointer">
                  <Dumbbell className="h-4 w-4" />
                  Start Workout
                  <ChevronRight className="h-4 w-4" />
                </button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}

      {plan && (
        <Card>
          <CardHeader>
            <CardTitle>Timeline Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={completionPercent} showLabel />
            <div className="mt-3 flex justify-between text-xs text-muted-foreground">
              <span>Started {formatDate(plan.startDate)}</span>
              <span>Ends {formatDate(plan.endDate)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {upcoming && upcoming.date !== today && (
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Workout</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{capitalize(upcoming.workoutType)}</p>
            <p className="text-sm text-muted-foreground">
              {formatDate(upcoming.date)} · {formatDuration(upcoming.estimatedDuration)}
            </p>
          </CardContent>
        </Card>
      )}

      {preferences && (
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-sm text-muted-foreground">Current Weight</p>
              <p className="text-xl font-bold">{preferences.weight} kg</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Goal</p>
              <p className="font-medium capitalize">{preferences.goal.replace(/_/g, ' ')}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function calculateStreak(history: WorkoutHistoryEntry[]): number {
  if (history.length === 0) return 0
  let streak = 0
  const sorted = [...history].sort((a, b) => b.date.localeCompare(a.date))
  const today = toISODate()
  let checkDate = today

  for (const entry of sorted) {
    if (entry.date === checkDate) {
      streak++
      const d = new Date(checkDate)
      d.setDate(d.getDate() - 1)
      checkDate = toISODate(d)
    } else if (entry.date < checkDate) {
      break
    }
  }
  return streak
}

function calculateLongestStreak(history: WorkoutHistoryEntry[]): number {
  if (history.length === 0) return 0
  const dates = [...new Set(history.map((h) => h.date))].sort()
  let max = 1
  let current = 1

  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1])
    const curr = new Date(dates[i])
    const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
    if (diff === 1) {
      current++
      max = Math.max(max, current)
    } else {
      current = 1
    }
  }
  return max
}
