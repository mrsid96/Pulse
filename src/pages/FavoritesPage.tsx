import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Heart, Search } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { getFavoriteExercises, addFavoriteExercise, removeFavoriteExercise } from '@/services/firestore'
import { EXERCISE_LIBRARY, getExerciseById } from '@/constants/exercises'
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

  const filtered = EXERCISE_LIBRARY.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.primaryMuscle.includes(search.toLowerCase()),
  )

  const favoriteExercises = favorites.map((id) => getExerciseById(id)).filter(Boolean)

  return (
    <div className="space-y-6">
      <PageHeader title="Favorites" backTo="/profile" />

      {favoriteExercises.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Your Favorites ({favoriteExercises.length})</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {favoriteExercises.map((exercise) => exercise && (
              <Link key={exercise.id} to={`/library/${exercise.id}`}>
                <Card className="transition-colors hover:border-primary/50">
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">{exercise.name}</p>
                      <Badge variant="outline" className="mt-1">{capitalize(exercise.primaryMuscle)}</Badge>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => { e.preventDefault(); toggleFavorite(exercise.id) }}
                    >
                      <Heart className="h-5 w-5 fill-primary text-primary" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search exercises..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.slice(0, 20).map((exercise) => (
          <Link key={exercise.id} to={`/library/${exercise.id}`}>
            <Card className="transition-colors hover:border-primary/50">
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{exercise.name}</p>
                  <div className="mt-1 flex gap-1">
                    <Badge variant="outline">{capitalize(exercise.primaryMuscle)}</Badge>
                    <Badge variant="secondary">{exercise.difficulty}</Badge>
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={(e) => { e.preventDefault(); toggleFavorite(exercise.id) }}
                >
                  <Heart className={`h-5 w-5 ${favorites.includes(exercise.id) ? 'fill-primary text-primary' : ''}`} />
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
