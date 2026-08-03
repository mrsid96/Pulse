import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { getActiveWorkoutPlan, getWorkoutDays } from '@/services/firestore'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/cn'
import type { WorkoutDay } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'
import {
  startOfMonth, endOfMonth, eachDayOfInterval, format, isSameMonth, isToday,
} from 'date-fns'

export default function CalendarPage() {
  const { user, loading: authLoading } = useAuth()
  const [days, setDays] = useState<WorkoutDay[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentMonth, setCurrentMonth] = useState(new Date())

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
        const plan = await getActiveWorkoutPlan(userId)
        if (plan?.id) {
          const workoutDays = await getWorkoutDays(plan.id, userId)
          if (!cancelled) setDays(workoutDays)
        }
      } catch (err) {
        console.error(err)
        if (!cancelled) setError('Failed to load calendar.')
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
      <div className="space-y-4">
        <PageHeader title="Calendar" />
        <p className="text-center text-muted-foreground">{error}</p>
        <Button onClick={() => window.location.reload()} className="mx-auto block">Retry</Button>
      </div>
    )
  }

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startPadding = (monthStart.getDay() + 6) % 7

  function getWorkoutForDate(date: Date) {
    const dateStr = format(date, 'yyyy-MM-dd')
    return days.find((d) => d.date === dateStr)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Calendar" subtitle="Track completed, scheduled, and missed workouts" />

      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
          className="rounded-lg border border-border px-3 py-2 text-sm cursor-pointer"
        >
          Prev
        </button>
        <span className="text-sm font-medium">
          {format(currentMonth, 'MMMM yyyy')}
        </span>
        <button
          onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
          className="rounded-lg border border-border px-3 py-2 text-sm cursor-pointer"
        >
          Next
        </button>
      </div>

      {days.length === 0 && (
        <p className="text-center text-sm text-muted-foreground">No workouts scheduled yet.</p>
      )}

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <div key={d} className="py-2">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: startPadding }).map((_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {calendarDays.map((date) => {
          const workout = getWorkoutForDate(date)
          return (
            <div
              key={date.toISOString()}
              className={cn(
                'flex aspect-square flex-col items-center justify-center rounded-lg border text-sm',
                isToday(date) && 'border-primary ring-1 ring-primary',
                !isSameMonth(date, currentMonth) && 'opacity-30',
                workout?.status === 'completed' && 'bg-success/15 border-success/30',
                workout?.status === 'missed' && 'bg-destructive/15 border-destructive/30',
                workout?.status === 'scheduled' && workout && 'bg-primary/10 border-primary/30',
              )}
            >
              <span className="font-medium">{format(date, 'd')}</span>
              {workout && (
                <span className="text-[10px] text-muted-foreground">
                  {workout.status === 'completed' ? '✓' : workout.status === 'missed' ? '✗' : '•'}
                </span>
              )}
            </div>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-success/30" /> Completed</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-primary/30" /> Scheduled</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-destructive/30" /> Missed</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded border" /> Rest</span>
      </div>
    </div>
  )
}
