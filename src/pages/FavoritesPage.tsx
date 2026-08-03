import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useQueries } from '@tanstack/react-query'
import { Heart, Search } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { getFavoriteExercises, addFavoriteExercise, removeFavoriteExercise } from '@/services/firestore'
import { fetchExerciseById } from '@/services/exercisedb/client'
import { exerciseDbKeys } from '@/hooks/useExerciseDb'
import { capitalize } from '@/utils/format'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function FavoritesPage() {
  const { user } = useAuth()
  const [favorites, setFavorites] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    getFavoriteExercises(user.uid).then((f) => {
      setFavorites(f)
      setLoading(false)
    })
  }, [user])

  const favoriteQueries = useQueries({
    queries: favorites.map((id) => ({
      queryKey: exerciseDbKeys.detail(id),
      queryFn: () => fetchExerciseById(id),
      select: (res: Awaited<ReturnType<typeof fetchExerciseById>>) => res.data,
      staleTime: 60 * 60 * 1000,
    })),
  })

  async function toggleFavorite(exerciseId: string) {
    if (!user) return
    if (favorites.includes(exerciseId)) {
      await removeFavoriteExercise(user.uid, exerciseId)
      setFavorites(favorites.filter((f) => f !== exerciseId))
    } else {
      await addFavoriteExercise(user.uid, exerciseId)
      setFavorites([...favorites, exerciseId])
    }
  }

  if (loading) return <PageSkeleton />

  const favoriteExercises = favoriteQueries
    .map((q) => q.data)
    .filter(Boolean)
    .filter((e) => !search || e!.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Favorites</h1>
        <Link to="/library" className="text-sm text-primary hover:underline">
          Browse Library
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Filter favorites..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {favoriteExercises.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <p>No favorite exercises yet.</p>
            <Link to="/library" className="mt-2 inline-block text-primary hover:underline">
              Explore the exercise library
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {favoriteExercises.map((exercise) => exercise && (
            <Link key={exercise.exerciseId} to={`/library/${exercise.exerciseId}`}>
              <Card className="overflow-hidden transition-colors hover:border-primary/50">
                <div className="aspect-video bg-muted">
                  <img src={exercise.gifUrl} alt="" className="h-full w-full object-contain" />
                </div>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium capitalize">{exercise.name}</p>
                    {exercise.bodyParts?.[0] && (
                      <Badge variant="outline" className="mt-1">{capitalize(exercise.bodyParts[0])}</Badge>
                    )}
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => { e.preventDefault(); toggleFavorite(exercise.exerciseId) }}
                  >
                    <Heart className="h-5 w-5 fill-primary text-primary" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
