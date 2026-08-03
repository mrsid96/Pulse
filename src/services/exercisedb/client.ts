import type {
  ExerciseDbDetailResponse,
  ExerciseDbListResponse,
  ExerciseDbNameListResponse,
  ExerciseDbSearchResponse,
  ExerciseListParams,
} from './types'

const BASE_URL = import.meta.env.VITE_EXERCISEDB_API_URL || 'https://oss.exercisedb.dev'
const MAX_RETRIES = 2
const RETRY_DELAY_MS = 600

const nameIndexCache = new Map<string, string>()

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function request<T>(path: string, params?: Record<string, string | number | undefined>): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }

  let lastError: Error | null = null

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url.toString())
      if (res.status === 503 || res.status === 429) {
        throw new Error(`ExerciseDB temporarily unavailable (${res.status})`)
      }
      if (!res.ok) {
        throw new Error(`ExerciseDB request failed: ${res.status}`)
      }
      return (await res.json()) as T
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('ExerciseDB request failed')
      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_DELAY_MS * (attempt + 1))
      }
    }
  }

  throw lastError ?? new Error('ExerciseDB request failed')
}

export async function fetchExercises(params: ExerciseListParams = {}): Promise<ExerciseDbListResponse> {
  return request<ExerciseDbListResponse>('/api/v1/exercises', {
    limit: params.limit ?? 25,
    after: params.after,
    before: params.before,
    bodyParts: params.bodyParts,
    equipments: params.equipments,
    muscles: params.muscles,
  })
}

export async function fetchExerciseById(exerciseId: string): Promise<ExerciseDbDetailResponse> {
  return request<ExerciseDbDetailResponse>(`/api/v1/exercises/${exerciseId}`)
}

/** Prefer list + client match — search endpoint is rate-limited on free tier. */
export async function searchExercisesDb(
  search: string,
  _threshold = 0.3,
): Promise<ExerciseDbSearchResponse> {
  const term = search.trim().toLowerCase()
  if (!term) return { success: true, data: [] }

  const cached = nameIndexCache.get(term)
  if (cached) {
    const detail = await fetchExerciseById(cached)
    return {
      success: true,
      data: [{ exerciseId: detail.data.exerciseId, name: detail.data.name, gifUrl: detail.data.gifUrl }],
    }
  }

  let after: string | undefined
  const matches: ExerciseDbSearchResponse['data'] = []

  for (let page = 0; page < 60; page++) {
    const result = await fetchExercises({ limit: 25, after })
    for (const exercise of result.data) {
      const name = exercise.name.toLowerCase()
      if (name.includes(term)) {
        matches.push({
          exerciseId: exercise.exerciseId,
          name: exercise.name,
          gifUrl: exercise.gifUrl,
        })
        nameIndexCache.set(name, exercise.exerciseId)
      }
    }

    if (matches.length > 0) break
    if (!result.meta.hasNextPage || !result.meta.nextCursor) break
    after = result.meta.nextCursor
  }

  matches.sort((a, b) => {
    const aName = a.name.toLowerCase()
    const bName = b.name.toLowerCase()
    const aExact = aName === term ? 0 : 1
    const bExact = bName === term ? 0 : 1
    if (aExact !== bExact) return aExact - bExact
    return aName.localeCompare(bName)
  })

  return { success: true, data: matches }
}

export async function fetchBodyParts(): Promise<ExerciseDbNameListResponse> {
  return request<ExerciseDbNameListResponse>('/api/v1/bodyparts')
}

export async function fetchEquipments(): Promise<ExerciseDbNameListResponse> {
  return request<ExerciseDbNameListResponse>('/api/v1/equipments')
}

export async function fetchMuscles(): Promise<ExerciseDbNameListResponse> {
  return request<ExerciseDbNameListResponse>('/api/v1/muscles')
}

export async function fetchAllExercises(params: Omit<ExerciseListParams, 'after' | 'before'> = {}) {
  const all: ExerciseDbListResponse['data'] = []
  let after: string | undefined
  let hasNext = true

  while (hasNext) {
    const page = await fetchExercises({ ...params, limit: 25, after })
    all.push(...page.data)
    hasNext = page.meta.hasNextPage
    after = page.meta.nextCursor
    if (!after) break
  }

  return all
}

/** Resolve legacy slug IDs to ExerciseDB IDs without the rate-limited search endpoint. */
export async function resolveExerciseDbId(exerciseId: string): Promise<string | null> {
  if (/^[a-zA-Z0-9]{6,10}$/.test(exerciseId)) {
    return exerciseId
  }

  const term = exerciseId.replace(/-/g, ' ').toLowerCase().trim()
  if (!term) return null

  const cached = nameIndexCache.get(term)
  if (cached) return cached

  const { data } = await searchExercisesDb(term)
  const match = data[0]
  if (match) {
    nameIndexCache.set(term, match.exerciseId)
    return match.exerciseId
  }
  return null
}

/** Client-side filter helper for library search (avoids search API). */
export function filterExercisesByName<T extends { name: string }>(exercises: T[], query: string): T[] {
  const term = query.trim().toLowerCase()
  if (!term) return exercises
  return exercises.filter((e) => e.name.toLowerCase().includes(term))
}
