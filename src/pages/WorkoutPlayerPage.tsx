import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import {
  ChevronLeft, SkipForward, Check, Timer, Play, Pause, RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useAuth } from '@/features/auth/AuthContext'
import { getWorkoutDayById, updateWorkoutDay, addWorkoutHistory, getWorkoutHistory } from '@/services/firestore'
import { onWorkoutCompleted } from '@/services/gamification/events'
import { ACHIEVEMENTS } from '@/constants'
import { getExerciseById } from '@/constants/exercises'
import { resolveExerciseVideo } from '@/constants/exerciseVideos'
import { formatDuration } from '@/utils/format'
import type { WorkoutDay } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'
import { FullPageLoader } from '@/components/common/LoadingSpinner'
import { ExerciseVideoPlayer } from '@/components/common/ExerciseVideoPlayer'

export default function WorkoutPlayerPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [workout, setWorkout] = useState<WorkoutDay | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState(false)
  const [workoutNotes, setWorkoutNotes] = useState('')
  const [xpResult, setXpResult] = useState<{ xpEarned: number; leveledUp: boolean; newLevel: number; newAchievements: string[] } | null>(null)
  const [restTimer, setRestTimer] = useState(0)
  const [timerActive, setTimerActive] = useState(false)
  const [startTime] = useState(Date.now())

  useEffect(() => {
    if (!id) return
    getWorkoutDayById(id).then((day) => {
      setWorkout(day)
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    if (!timerActive || restTimer <= 0) return
    const interval = setInterval(() => {
      setRestTimer((t) => {
        if (t <= 1) {
          setTimerActive(false)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [timerActive, restTimer])

  const currentExercise = workout?.exercises[currentIndex]
  const exercise = currentExercise ? getExerciseById(currentExercise.exerciseId) : null
  const progress = workout ? ((currentIndex + 1) / workout.exercises.length) * 100 : 0

  const markComplete = useCallback(() => {
    if (!workout || !currentExercise) return
    const updated = { ...workout }
    updated.exercises[currentIndex] = { ...currentExercise, completed: true }
    setWorkout(updated)

    if (currentExercise.restTime > 0) {
      setRestTimer(currentExercise.restTime)
      setTimerActive(true)
    }

    if (currentIndex < workout.exercises.length - 1) {
      setTimeout(() => setCurrentIndex(currentIndex + 1), currentExercise.restTime > 0 ? currentExercise.restTime * 1000 : 500)
    }
  }, [workout, currentExercise, currentIndex])

  const skipExercise = useCallback(() => {
    if (!workout || !currentExercise) return
    const updated = { ...workout }
    updated.exercises[currentIndex] = { ...currentExercise, skipped: true }
    setWorkout(updated)
    if (currentIndex < workout.exercises.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }, [workout, currentExercise, currentIndex])

  async function finishWorkout() {
    if (!workout || !user) return

    const duration = Math.round((Date.now() - startTime) / 60000)
    const completedCount = workout.exercises.filter((e) => e.completed).length
    const skippedCount = workout.exercises.filter((e) => e.skipped).length

    const updated: WorkoutDay = {
      ...workout,
      status: 'completed',
      completedAt: new Date().toISOString(),
      actualDuration: duration,
      exercises: workout.exercises,
    }

    await updateWorkoutDay(updated)
    await addWorkoutHistory({
      id: `history_${Date.now()}`,
      userId: user.uid,
      workoutDayId: workout.id,
      date: workout.date,
      exercisesCompleted: completedCount,
      exercisesSkipped: skippedCount,
      totalExercises: workout.exercises.length,
      duration,
      calories: workout.caloriesEstimate,
      completionPercent: Math.round((completedCount / workout.exercises.length) * 100),
      skippedExercises: workout.exercises.filter((e) => e.skipped).map((e) => e.exerciseId),
      completedAt: new Date().toISOString(),
      notes: workoutNotes || undefined,
    })

    const history = await getWorkoutHistory(user.uid)
    const result = await onWorkoutCompleted(user.uid, history)
    setXpResult(result)

    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } })
    if (result.leveledUp) {
      setTimeout(() => confetti({ particleCount: 150, spread: 100, origin: { y: 0.4 } }), 500)
    }
    setCompleted(true)
  }

  if (loading) return <PageSkeleton />
  if (!workout) return <div className="text-center py-20">Workout not found</div>

  if (completed) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-lg space-y-6 py-12 text-center"
      >
        <div className="text-6xl">🎉</div>
        <h1 className="text-3xl font-bold">Workout Complete!</h1>
        <p className="text-muted-foreground">
          Great job! You completed {workout.exercises.filter((e) => e.completed).length} of {workout.exercises.length} exercises.
        </p>
        <div className="grid grid-cols-3 gap-4">
          <Card><CardContent className="p-4"><p className="text-2xl font-bold">{formatDuration(workout.actualDuration || 0)}</p><p className="text-xs text-muted-foreground">Duration</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-2xl font-bold">{workout.caloriesEstimate}</p><p className="text-xs text-muted-foreground">Calories</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-2xl font-bold text-primary">+{xpResult?.xpEarned || 100}</p><p className="text-xs text-muted-foreground">XP Earned</p></CardContent></Card>
        </div>
        {xpResult?.leveledUp && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="rounded-lg bg-primary/10 p-4">
            <p className="text-lg font-bold text-primary">Level Up! 🎊</p>
            <p className="text-sm text-muted-foreground">You reached Level {xpResult.newLevel}</p>
          </motion.div>
        )}
        {xpResult && xpResult.newAchievements.length > 0 && (
          <div className="space-y-2">
            {xpResult.newAchievements.map((aid) => {
              const a = ACHIEVEMENTS.find((x) => x.id === aid)
              return a ? (
                <div key={aid} className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3">
                  <p className="font-medium">{a.icon} Achievement Unlocked!</p>
                  <p className="text-sm">{a.name}</p>
                </div>
              ) : null
            })}
          </div>
        )}
        <Button onClick={() => navigate('/dashboard')} size="lg">Back to Dashboard</Button>
      </motion.div>
    )
  }

  if (!exercise) return <FullPageLoader />

  const isLast = currentIndex === workout.exercises.length - 1

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/planner')}>
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>
        <Badge>{currentIndex + 1} / {workout.exercises.length}</Badge>
      </div>

      <Progress value={progress} showLabel />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{exercise.name}</CardTitle>
              <div className="flex gap-2">
                <Badge variant="outline">{exercise.primaryMuscle}</Badge>
                <Badge variant="secondary">{currentExercise?.sets} sets × {currentExercise?.reps}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ExerciseVideoPlayer
                key={exercise.id}
                videoId={resolveExerciseVideo(exercise)}
                title={exercise.name}
              />

              <p className="text-sm text-muted-foreground">{exercise.description}</p>

              {exercise.tips.length > 0 && (
                <div>
                  <p className="text-sm font-medium">Tips</p>
                  <ul className="mt-1 list-inside list-disc text-sm text-muted-foreground">
                    {exercise.tips.map((tip) => <li key={tip}>{tip}</li>)}
                  </ul>
                </div>
              )}

              {restTimer > 0 && (
                <div className="flex items-center justify-center gap-4 rounded-lg bg-secondary p-4">
                  <Timer className="h-6 w-6 text-primary" />
                  <span className="text-3xl font-bold tabular-nums">{restTimer}s</span>
                  <Button size="icon" variant="ghost" onClick={() => setTimerActive(!timerActive)}>
                    {timerActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => { setRestTimer(0); setTimerActive(false) }}>
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      <div className="flex gap-3">
        <Button variant="outline" disabled={currentIndex === 0} onClick={() => setCurrentIndex(currentIndex - 1)} className="flex-1">
          <ChevronLeft className="h-4 w-4" /> Previous
        </Button>
        <Button variant="outline" onClick={skipExercise} className="flex-1">
          <SkipForward className="h-4 w-4" /> Skip
        </Button>
        {isLast ? (
          <Button onClick={() => { markComplete(); setTimeout(finishWorkout, 500) }} className="flex-1">
            <Check className="h-4 w-4" /> Finish
          </Button>
        ) : (
          <Button onClick={markComplete} className="flex-1">
            <Check className="h-4 w-4" /> Complete
          </Button>
        )}
      </div>

      {isLast && (
        <div className="space-y-2">
          <label className="text-sm font-medium">Workout Notes (optional)</label>
          <textarea
            className="w-full rounded-lg border bg-background p-3 text-sm resize-none"
            rows={2}
            placeholder="Felt strong, increase weight, knee pain..."
            value={workoutNotes}
            onChange={(e) => setWorkoutNotes(e.target.value)}
          />
        </div>
      )}
    </div>
  )
}
