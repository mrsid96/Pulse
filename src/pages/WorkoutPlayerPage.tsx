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
import { getWorkoutDayById, updateWorkoutDay, addWorkoutHistory } from '@/services/firestore'
import { useResolvedExercise } from '@/hooks/useExerciseDb'
import { hasDemonstrationImage } from '@/services/exercisedb/client'
import { formatInstructions } from '@/services/exercisedb/mappers'
import { formatDuration, capitalize } from '@/utils/format'
import type { WorkoutDay } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'
import { FullPageLoader } from '@/components/common/LoadingSpinner'
import { ExerciseGifPlayer } from '@/components/common/ExerciseGifPlayer'

export default function WorkoutPlayerPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [workout, setWorkout] = useState<WorkoutDay | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState(false)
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
  const { data: exercise, isLoading: exerciseLoading } = useResolvedExercise(
    currentExercise?.exerciseId,
    currentExercise?.name,
  )
  const progress = workout ? ((currentIndex + 1) / workout.exercises.length) * 100 : 0

  // Auto-skip exercises without a demonstration image (legacy workouts or missing wger media)
  useEffect(() => {
    if (!workout || !currentExercise || exerciseLoading || currentExercise.skipped) return
    if (hasDemonstrationImage(exercise?.gifUrl)) return

    const updated = { ...workout }
    updated.exercises[currentIndex] = { ...currentExercise, skipped: true }
    setWorkout(updated)

    if (currentIndex < workout.exercises.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }, [workout, currentExercise, exerciseLoading, exercise?.gifUrl, currentIndex])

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
    })

    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } })
    setCompleted(true)
  }

  if (loading) return <PageSkeleton />
  if (!workout) return <div className="text-center py-20">Workout not found</div>

  if (workout.exercises.length === 0) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-20 text-center">
        <p className="text-muted-foreground">This workout has no exercises. Try regenerating your plan.</p>
        <Button onClick={() => navigate('/planner')}>Back to Planner</Button>
      </div>
    )
  }

  const allSkipped = workout.exercises.every((e) => e.skipped)
  if (!exerciseLoading && allSkipped) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-20 text-center">
        <p className="text-muted-foreground">
          All exercises in this workout were skipped because no demonstration images are available.
        </p>
        <Button onClick={() => navigate('/planner')}>Back to Planner</Button>
      </div>
    )
  }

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
          <Card><CardContent className="p-4"><p className="text-2xl font-bold">{Math.round((workout.exercises.filter((e) => e.completed).length / workout.exercises.length) * 100)}%</p><p className="text-xs text-muted-foreground">Complete</p></CardContent></Card>
        </div>
        <Button onClick={() => navigate('/dashboard')} size="lg">Back to Dashboard</Button>
      </motion.div>
    )
  }

  if (exerciseLoading || !exercise || !hasDemonstrationImage(exercise.gifUrl)) return <FullPageLoader />

  const instructions = formatInstructions(exercise.instructions)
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
              <CardTitle className="text-xl capitalize">{exercise.name}</CardTitle>
              <div className="flex gap-2">
                {exercise.bodyParts?.map((part) => (
                  <Badge key={part} variant="outline">{capitalize(part)}</Badge>
                ))}
                <Badge variant="secondary">{currentExercise?.sets} sets × {currentExercise?.reps}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ExerciseGifPlayer
                key={exercise.exerciseId}
                gifUrl={exercise.gifUrl}
                name={exercise.name}
              />

              {instructions.length > 0 && (
                <div>
                  <p className="text-sm font-medium">Instructions</p>
                  <ol className="mt-1 list-inside list-decimal text-sm text-muted-foreground">
                    {instructions.slice(0, 4).map((step, i) => <li key={i}>{step}</li>)}
                  </ol>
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
    </div>
  )
}
