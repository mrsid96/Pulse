import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Loader2, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useExercises, useBodyParts } from '@/hooks/useExerciseDb'
import { filterExercisesByName } from '@/services/exercisedb/client'
import { capitalize } from '@/utils/format'

export default function LibraryPage() {
  const [search, setSearch] = useState('')
  const [bodyPart, setBodyPart] = useState<string>('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const { data: bodyParts } = useBodyParts()
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    isLoading,
    isError,
    error,
  } = useExercises({
    bodyPart: bodyPart || undefined,
  })

  const allLoaded = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data],
  )

  const exercises = useMemo(
    () => (debouncedSearch ? filterExercisesByName(allLoaded, debouncedSearch) : allLoaded),
    [allLoaded, debouncedSearch],
  )

  const total = data?.pages[0]?.meta.total ?? 0
  const hasActiveFilters = Boolean(debouncedSearch || bodyPart)

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    setDebouncedSearch(search.trim())
  }

  function clearFilters() {
    setSearch('')
    setDebouncedSearch('')
    setBodyPart('')
  }

  // When searching, auto-load more pages until we have enough matches or exhaust the dataset
  useEffect(() => {
    if (!debouncedSearch || !hasNextPage || isFetching) return
    if (exercises.length < 12) {
      fetchNextPage()
    }
  }, [debouncedSearch, hasNextPage, isFetching, exercises.length, fetchNextPage])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Exercise Library</h1>
        <p className="text-muted-foreground">
          1,500+ exercises with GIF demonstrations from ExerciseDB
        </p>
      </div>

      <form onSubmit={handleSearchSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Clear search input"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button type="submit">Search</Button>
        {hasActiveFilters && (
          <Button type="button" variant="outline" onClick={clearFilters}>
            Clear
          </Button>
        )}
      </form>

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>Filters:</span>
          {debouncedSearch && <Badge variant="secondary">"{debouncedSearch}"</Badge>}
          {bodyPart && <Badge variant="secondary">{capitalize(bodyPart)}</Badge>}
        </div>
      )}

      {!debouncedSearch && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setBodyPart('')}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium cursor-pointer ${
              !bodyPart ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
            }`}
          >
            All
          </button>
          {bodyParts?.map((part) => (
            <button
              key={part}
              type="button"
              onClick={() => setBodyPart(part)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium cursor-pointer ${
                bodyPart === part ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
              }`}
            >
              {capitalize(part)}
            </button>
          ))}
        </div>
      )}

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {isError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Failed to load exercises. {error instanceof Error ? error.message : 'Please try again.'}
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <p className="text-sm text-muted-foreground">
            Showing {exercises.length} of {total} exercises
            {debouncedSearch && hasNextPage ? ' (loading more…)' : ''}
          </p>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {exercises.map((exercise) => (
              <Link key={exercise.exerciseId} to={`/library/${exercise.exerciseId}`}>
                <Card className="h-full overflow-hidden transition-colors hover:border-primary/50">
                  <div className="aspect-square bg-muted">
                    <img
                      src={exercise.gifUrl}
                      alt=""
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <CardContent className="p-4">
                    <p className="font-medium capitalize leading-snug">{exercise.name}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {exercise.bodyParts?.map((part) => (
                        <Badge key={part} variant="outline">{capitalize(part)}</Badge>
                      ))}
                      {exercise.equipments?.[0] && (
                        <Badge variant="secondary">{capitalize(exercise.equipments[0])}</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {!debouncedSearch && hasNextPage && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...</>
                ) : (
                  'Load more'
                )}
              </Button>
            </div>
          )}

          {exercises.length === 0 && (
            <div className="py-12 text-center text-muted-foreground">
              <p>No exercises found. Try a different search or filter.</p>
              {hasActiveFilters && (
                <Button variant="link" onClick={clearFilters} className="mt-2">
                  Clear all filters
                </Button>
              )}
            </div>
          )}
        </>
      )}

      <p className="text-center text-xs text-muted-foreground">
        Exercise data and GIFs provided by{' '}
        <a href="https://ascendapi.com" target="_blank" rel="noopener noreferrer" className="underline">
          AscendAPI / ExerciseDB
        </a>
      </p>
    </div>
  )
}
