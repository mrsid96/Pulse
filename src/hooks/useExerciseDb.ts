import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import {
  fetchBodyParts,
  fetchEquipments,
  fetchExerciseById,
  fetchExercises,
  resolveExerciseDbId,
} from '@/services/exercisedb/client'

export const exerciseDbKeys = {
  all: ['exercisedb'] as const,
  list: (filters: Record<string, string | undefined>) => [...exerciseDbKeys.all, 'list', filters] as const,
  detail: (id: string) => [...exerciseDbKeys.all, 'detail', id] as const,
  search: (q: string) => [...exerciseDbKeys.all, 'search', q] as const,
  bodyParts: () => [...exerciseDbKeys.all, 'bodyparts'] as const,
  equipments: () => [...exerciseDbKeys.all, 'equipments'] as const,
}

export function useExercises(filters: {
  bodyPart?: string
  equipment?: string
}) {
  return useInfiniteQuery({
    queryKey: exerciseDbKeys.list({
      bodyPart: filters.bodyPart,
      equipment: filters.equipment,
    }),
    queryFn: ({ pageParam }) =>
      fetchExercises({
        limit: 25,
        after: pageParam,
        bodyParts: filters.bodyPart,
        equipments: filters.equipment,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => {
      if (!lastPage.meta.hasNextPage) return undefined
      return 'nextCursor' in lastPage.meta ? lastPage.meta.nextCursor : undefined
    },
    staleTime: 30 * 60 * 1000,
  })
}

export function useExercise(exerciseId: string | undefined) {
  return useQuery({
    queryKey: exerciseDbKeys.detail(exerciseId ?? ''),
    queryFn: () => fetchExerciseById(exerciseId!),
    enabled: Boolean(exerciseId),
    staleTime: 60 * 60 * 1000,
    select: (res) => res.data,
  })
}

export function useExerciseSearch(query: string) {
  return useQuery({
    queryKey: exerciseDbKeys.search(query),
    queryFn: async () => {
      const { searchExercisesDb } = await import('@/services/exercisedb/client')
      const res = await searchExercisesDb(query)
      return res.data
    },
    enabled: query.length >= 2,
    staleTime: 10 * 60 * 1000,
  })
}

export function useBodyParts() {
  return useQuery({
    queryKey: exerciseDbKeys.bodyParts(),
    queryFn: fetchBodyParts,
    staleTime: 24 * 60 * 60 * 1000,
    select: (res) => res.data.map((b) => b.name),
  })
}

export function useEquipments() {
  return useQuery({
    queryKey: exerciseDbKeys.equipments(),
    queryFn: fetchEquipments,
    staleTime: 24 * 60 * 60 * 1000,
    select: (res) => res.data.map((e) => e.name),
  })
}

/** Resolve legacy slug IDs, then fetch full exercise details. */
export function useResolvedExercise(exerciseId: string | undefined) {
  return useQuery({
    queryKey: [...exerciseDbKeys.all, 'resolved', exerciseId ?? ''],
    queryFn: async () => {
      const resolvedId = await resolveExerciseDbId(exerciseId!)
      if (!resolvedId) return null
      const res = await fetchExerciseById(resolvedId)
      return res.data
    },
    enabled: Boolean(exerciseId),
    staleTime: 60 * 60 * 1000,
    retry: 1,
  })
}
