import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Play } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { EXERCISE_LIBRARY } from '@/constants/exercises'
import { getYouTubeThumbnailUrl, resolveExerciseVideo } from '@/constants/exerciseVideos'
import { MUSCLE_GROUPS } from '@/constants'
import { capitalize } from '@/utils/format'
import type { MuscleGroup } from '@/types'
import { cn } from '@/utils/cn'

export default function LibraryPage() {
  const [search, setSearch] = useState('')
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return EXERCISE_LIBRARY.filter((exercise) => {
      if (muscle !== 'all' && exercise.primaryMuscle !== muscle) return false
      if (!q) return true
      return (
        exercise.name.toLowerCase().includes(q) ||
        exercise.primaryMuscle.includes(q) ||
        exercise.equipment.some((e) => e.includes(q)) ||
        exercise.difficulty.includes(q)
      )
    })
  }, [search, muscle])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Exercise Library</h1>
        <p className="text-muted-foreground">
          {EXERCISE_LIBRARY.length} exercises with video demonstrations
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name, muscle, equipment..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setMuscle('all')}
          className={cn(
            'shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer',
            muscle === 'all' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground',
          )}
        >
          All
        </button>
        {MUSCLE_GROUPS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMuscle(m)}
            className={cn(
              'shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer',
              muscle === m ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground',
            )}
          >
            {capitalize(m)}
          </button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">
        Showing {filtered.length} exercise{filtered.length !== 1 ? 's' : ''}
      </p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((exercise) => {
          const videoId = resolveExerciseVideo(exercise)
          return (
            <Link key={exercise.id} to={`/library/${exercise.id}`}>
              <Card className="h-full overflow-hidden transition-colors hover:border-primary/50">
                <div className="relative aspect-video bg-muted">
                  <img
                    src={getYouTubeThumbnailUrl(videoId)}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600/90">
                      <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
                    </div>
                  </div>
                </div>
                <CardContent className="p-4">
                  <p className="font-medium leading-snug">{exercise.name}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Badge variant="outline">{capitalize(exercise.primaryMuscle)}</Badge>
                    <Badge variant="secondary">{exercise.difficulty}</Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">
          No exercises match your search.
        </div>
      )}
    </div>
  )
}
