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
import { getUserStats } from '@/services/firestore/users'
import { getDailyMissions } from '@/services/firestore/missions'
import { calculateStreak, calculateLongestStreak } from '@/services/gamification/streak'
import { XPBar } from '@/components/gamification/XPBar'
import { LevelBadge } from '@/components/gamification/LevelBadge'
import { MissionCard } from '@/features/missions/MissionCard'
import type { UserStats, DailyMission } from '@/types/gamification'
import { MOTIVATIONAL_QUOTES } from '@/constants'
import { formatDate, formatDuration, getDaysRemaining, toISODate, capitalize } from '@/utils/format'
import type { WorkoutPlan, WorkoutDay, WorkoutHistoryEntry } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function DashboardPage() {
  const { user, preferences, loading: authLoading } = useAuth()
  const [plan, setPlan] = useState<WorkoutPlan | null>(null)
  const [days, setDays] = useState<WorkoutDay[]>([])
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const [missions, setMissions] = useState<DailyMission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const quote = MOTIVATIONAL_QUOTES[new Date().getDate() % MOTIVATIONAL_QUOTES.length]

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      try {
        const p = await getActiveWorkoutPlan(user!.uid)
        if (cancelled) return
        if (p) {
          setPlan(p)
          const d = await getWorkoutDays(p.id, user!.uid)
          if (!cancelled) setDays(d)
        }
        const h = await getWorkoutHistory(user!.uid)
        if (!cancelled) setHistory(h)
        const s = await getUserStats(user!.uid)
        if (!cancelled) setStats(s)
        const m = await getDailyMissions(user!.uid)
        if (!cancelled) setMissions(m)
      } catch (err) {
        console.error(err)
        if (!cancelled) setError('Failed to load dashboard data.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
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

  const streak = stats?.currentStreak ?? calculateStreak(history)
  const longestStreak = stats?.longestStreak ?? calculateLongestStreak(history)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back, {user?.displayName?.split(' ')[0] || 'Athlete'}
          </h1>
          <p className="text-muted-foreground italic">"{quote}"</p>
        </div>
        {stats && <LevelBadge level={stats.level} size="lg" />}
      </div>

      {stats && (
        <Card>
          <CardContent className="p-4">
            <XPBar xp={stats.xp} level={stats.level} />
          </CardContent>
        </Card>
      )}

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

      {missions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Daily Missions</h2>
            <Link to="/missions" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {missions.map((m) => <MissionCard key={m.id} mission={m} />)}
          </div>
        </div>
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
