import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Clock, Flame } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { getActiveWorkoutPlan, getWorkoutDays } from '@/services/firestore'
import { getWeekDates, formatDate, formatDuration, capitalize } from '@/utils/format'
import type { WorkoutDay, WorkoutPlan } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'
import { cn } from '@/utils/cn'

export default function PlannerPage() {
  const { user, loading: authLoading } = useAuth()
  const [days, setDays] = useState<WorkoutDay[]>([])
  const [plan, setPlan] = useState<WorkoutPlan | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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
      } catch (err) {
        console.error(err)
        if (!cancelled) setError('Failed to load workout plan.')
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

  const weekDates = getWeekDates()
  const weekDays = weekDates.map((date) => {
    const dateStr = formatDate(date, 'yyyy-MM-dd')
    const workout = days.find((d) => d.date === dateStr)
    return { date, dateStr, workout }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Weekly Planner</h1>
        <p className="text-muted-foreground">
          Week {plan?.currentWeek || 1} of your {plan?.timeline || 60}-day plan
        </p>
      </div>

      {!plan && (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            No workout plan found. Complete onboarding to get started.
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3">
        {weekDays.map(({ date, dateStr, workout }, i) => (
          <motion.div
            key={dateStr}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            {workout ? (
              <Link to={`/workout/${workout.id}`}>
                <Card className={cn(
                  'transition-colors hover:border-primary/50 cursor-pointer',
                  workout.status === 'completed' && 'border-success/30 bg-success/5',
                )}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">{formatDate(date, 'EEE')}</p>
                        <p className="text-lg font-bold">{formatDate(date, 'd')}</p>
                      </div>
                      <div>
                        <p className="font-medium">{capitalize(workout.workoutType)}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDuration(workout.estimatedDuration)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Flame className="h-3 w-3" />
                            {workout.caloriesEstimate} cal
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={
                        workout.status === 'completed' ? 'success' :
                        workout.status === 'missed' ? 'destructive' :
                        workout.status === 'skipped' ? 'warning' : 'outline'
                      }>
                        {workout.status === 'completed' && <Check className="mr-1 h-3 w-3" />}
                        {workout.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ) : (
              <Card className="opacity-50">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">{formatDate(date, 'EEE')}</p>
                    <p className="text-lg font-bold">{formatDate(date, 'd')}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">Rest Day</p>
                </CardContent>
              </Card>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
