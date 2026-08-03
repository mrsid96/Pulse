import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useExercise } from '@/hooks/useExerciseDb'
import { ExerciseGifPlayer } from '@/components/common/ExerciseGifPlayer'
import { formatInstructions } from '@/services/exercisedb/mappers'
import { capitalize } from '@/utils/format'

export default function ExerciseDetailPage() {
  const { exerciseId } = useParams<{ exerciseId: string }>()
  const { data: exercise, isLoading, isError } = useExercise(exerciseId)

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (isError || !exercise) {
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

  const instructions = formatInstructions(exercise.instructions)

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
        <h1 className="text-2xl font-bold capitalize">{exercise.name}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          {exercise.bodyParts?.map((part) => (
            <Badge key={part} variant="outline">{capitalize(part)}</Badge>
          ))}
          {exercise.equipments?.map((eq) => (
            <Badge key={eq} variant="secondary">{capitalize(eq)}</Badge>
          ))}
        </div>
      </div>

      <ExerciseGifPlayer gifUrl={exercise.gifUrl} name={exercise.name} />

      {exercise.targetMuscles && exercise.targetMuscles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Target Muscles</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {exercise.targetMuscles.map((m) => (
              <Badge key={m} variant="outline">{capitalize(m)}</Badge>
            ))}
            {exercise.secondaryMuscles?.map((m) => (
              <Badge key={m} variant="secondary">{capitalize(m)} (secondary)</Badge>
            ))}
          </CardContent>
        </Card>
      )}

      {instructions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-inside list-decimal space-y-2 text-sm text-muted-foreground">
              {instructions.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
