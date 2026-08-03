import { Link, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getExerciseById } from '@/constants/exercises'
import { resolveExerciseVideo } from '@/constants/exerciseVideos'
import { ExerciseVideoPlayer } from '@/components/common/ExerciseVideoPlayer'
import { capitalize } from '@/utils/format'

export default function ExerciseDetailPage() {
  const { exerciseId } = useParams<{ exerciseId: string }>()
  const exercise = exerciseId ? getExerciseById(exerciseId) : undefined

  if (!exercise) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <p className="text-muted-foreground">Exercise not found.</p>
        <Link
          to="/library"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium"
        >
          Back to Library
        </Link>
      </div>
    )
  }

  const videoId = resolveExerciseVideo(exercise)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/library"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Library
      </Link>

      <div>
        <h1 className="text-2xl font-bold">{exercise.name}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge variant="outline">{capitalize(exercise.primaryMuscle)}</Badge>
          <Badge variant="secondary">{exercise.difficulty}</Badge>
          <Badge variant="outline">{exercise.category}</Badge>
          {exercise.equipment.map((eq) => (
            <Badge key={eq} variant="outline">{capitalize(eq.replace('_', ' '))}</Badge>
          ))}
        </div>
      </div>

      <ExerciseVideoPlayer videoId={videoId} title={exercise.name} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p className="text-muted-foreground">{exercise.description}</p>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-lg font-bold">{exercise.sets}</p>
              <p className="text-xs text-muted-foreground">Sets</p>
            </div>
            <div>
              <p className="text-lg font-bold">{exercise.reps}</p>
              <p className="text-xs text-muted-foreground">Reps</p>
            </div>
            <div>
              <p className="text-lg font-bold">{exercise.restTime}s</p>
              <p className="text-xs text-muted-foreground">Rest</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {exercise.tips.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
              {exercise.tips.map((tip) => <li key={tip}>{tip}</li>)}
            </ul>
          </CardContent>
        </Card>
      )}

      {exercise.commonMistakes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Common Mistakes</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
              {exercise.commonMistakes.map((m) => <li key={m}>{m}</li>)}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
