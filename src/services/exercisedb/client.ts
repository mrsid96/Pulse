import type {
  ExerciseDbDetailResponse,
  ExerciseDbExercise,
  ExerciseDbListResponse,
  ExerciseDbNameListResponse,
  ExerciseDbSearchResponse,
  ExerciseListParams,
  WgerExerciseInfo,
  WgerPaginated,
} from './types'
import { getExerciseById } from '@/constants/exercises'
import type { Exercise } from '@/types'

const BASE_URL = import.meta.env.VITE_WGER_API_URL || 'https://wger.de/api/v2'
const ENGLISH_LANGUAGE_ID = 2
const DEFAULT_LIMIT = 25
const MAX_RETRIES = 2
const RETRY_DELAY_MS = 600

const nameIndexCache = new Map<string, string>()
let categoryIdByName: Map<string, number> | null = null
let equipmentIdByName: Map<string, number> | null = null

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
        throw new Error(`wger API temporarily unavailable (${res.status})`)
      }
      if (!res.ok) {
        throw new Error(`wger API request failed: ${res.status}`)
      }
      return (await res.json()) as T
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('wger API request failed')
      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_DELAY_MS * (attempt + 1))
      }
    }
  }

  throw lastError ?? new Error('wger API request failed')
}

async function loadCategoryMap(): Promise<Map<string, number>> {
  if (categoryIdByName) return categoryIdByName
  const data = await request<WgerPaginated<{ id: number; name: string }>>('/exercisecategory/', { limit: 100 })
  categoryIdByName = new Map(data.results.map((c) => [c.name.toLowerCase(), c.id]))
  return categoryIdByName
}

async function loadEquipmentMap(): Promise<Map<string, number>> {
  if (equipmentIdByName) return equipmentIdByName
  const data = await request<WgerPaginated<{ id: number; name: string }>>('/equipment/', { limit: 100 })
  equipmentIdByName = new Map(data.results.map((e) => [e.name.toLowerCase(), e.id]))
  return equipmentIdByName
}

function parseOffset(cursor?: string): number {
  if (!cursor) return 0
  const offset = Number(cursor)
  return Number.isFinite(offset) && offset >= 0 ? offset : 0
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim()
}

function parseDescriptionToInstructions(description: string, descriptionSource?: string): string[] {
  const html = description || ''
  const liMatches = [...html.matchAll(/<li[^>]*>(.*?)<\/li>/gis)]
  const steps = liMatches.map((m) => stripHtml(m[1]).trim()).filter(Boolean)
  if (steps.length > 0) return steps

  const source = descriptionSource || stripHtml(html)
  const numbered = source
    .split(/\n+/)
    .map((line) => line.replace(/^\d+\.\s*/, '').trim())
    .filter(Boolean)
  if (numbered.length > 0) return numbered

  const plain = stripHtml(html)
  return plain ? [plain] : []
}

function getEnglishTranslation(info: WgerExerciseInfo) {
  return info.translations.find((t) => t.language === ENGLISH_LANGUAGE_ID) ?? info.translations[0]
}

function getDemonstrationImageUrl(info: WgerExerciseInfo): string {
  const mainImage = info.images.find((img) => img.is_main) ?? info.images[0]
  if (!mainImage) return ''
  return mainImage.thumbnails?.medium ?? mainImage.image
}

/** True when the URL points to an exercise demonstration (not a muscle diagram placeholder). */
export function hasDemonstrationImage(gifUrl: string | undefined): boolean {
  if (!gifUrl) return false
  return !gifUrl.includes('/static/images/muscles/')
}

async function searchWgerExerciseIdByName(name: string): Promise<string | null> {
  const trimmed = name.trim()
  if (!trimmed) return null

  const cacheKey = trimmed.toLowerCase()
  const cached = nameIndexCache.get(cacheKey)
  if (cached) return cached

  const data = await request<WgerPaginated<{ exercise: number; name: string }>>('/exercise-translation/', {
    name: trimmed,
    language: ENGLISH_LANGUAGE_ID,
    limit: 10,
  })

  const exact = data.results.find((r) => r.name.toLowerCase() === cacheKey)
  const match = exact ?? data.results[0]
  if (!match) return null

  const id = String(match.exercise)
  nameIndexCache.set(cacheKey, id)
  return id
}

function slugToDisplayName(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function mapLegacyExerciseToDb(exercise: Exercise): ExerciseDbExercise {
  return {
    exerciseId: exercise.id,
    name: exercise.name,
    gifUrl: '',
    bodyParts: [exercise.primaryMuscle],
    equipments: exercise.equipment,
    targetMuscles: [exercise.primaryMuscle],
    secondaryMuscles: exercise.secondaryMuscle,
    instructions: [
      exercise.description,
      ...exercise.tips,
      ...exercise.commonMistakes.map((m) => `Avoid: ${m}`),
    ].filter(Boolean),
  }
}

function mapWgerExercise(info: WgerExerciseInfo): ExerciseDbExercise {
  const translation = getEnglishTranslation(info)
  const muscleName = (m: { name_en: string; name: string }) => m.name_en || m.name

  return {
    exerciseId: String(info.id),
    name: translation?.name ?? 'Unknown exercise',
    gifUrl: getDemonstrationImageUrl(info),
    bodyParts: [info.category.name],
    equipments: info.equipment.map((e) => e.name),
    targetMuscles: info.muscles.map(muscleName),
    secondaryMuscles: info.muscles_secondary.map(muscleName),
    instructions: parseDescriptionToInstructions(
      translation?.description ?? '',
      translation?.description_source,
    ),
  }
}

function toListResponse(
  wgerData: WgerPaginated<WgerExerciseInfo>,
  limit: number,
  offset: number,
): ExerciseDbListResponse {
  const data = wgerData.results.map(mapWgerExercise)
  const hasNext = offset + limit < wgerData.count

  return {
    success: true,
    meta: {
      total: wgerData.count,
      hasNextPage: hasNext,
      hasPreviousPage: offset > 0,
      nextCursor: hasNext ? String(offset + limit) : undefined,
      previousCursor: offset > 0 ? String(Math.max(0, offset - limit)) : undefined,
    },
    data,
  }
}

async function resolveCategoryId(bodyPartName: string): Promise<number | undefined> {
  const map = await loadCategoryMap()
  return map.get(bodyPartName.toLowerCase().trim())
}

async function resolveEquipmentId(equipmentName: string): Promise<number | undefined> {
  const map = await loadEquipmentMap()
  return map.get(equipmentName.toLowerCase().trim())
}

async function fetchExerciseInfoPage(params: {
  limit: number
  offset: number
  categoryId?: number
  equipmentId?: number
}): Promise<WgerPaginated<WgerExerciseInfo>> {
  return request<WgerPaginated<WgerExerciseInfo>>('/exerciseinfo/', {
    limit: params.limit,
    offset: params.offset,
    language: ENGLISH_LANGUAGE_ID,
    category: params.categoryId,
    equipment: params.equipmentId,
  })
}

export async function fetchExercises(params: ExerciseListParams = {}): Promise<ExerciseDbListResponse> {
  const limit = params.limit ?? DEFAULT_LIMIT
  const offset = parseOffset(params.after)

  let categoryId: number | undefined
  if (params.bodyParts) {
    categoryId = await resolveCategoryId(params.bodyParts.split(',')[0].trim())
  }

  let equipmentId: number | undefined
  if (params.equipments) {
    const firstEquipment = params.equipments.split(',')[0].trim()
    equipmentId = await resolveEquipmentId(firstEquipment)
  }

  const page = await fetchExerciseInfoPage({ limit, offset, categoryId, equipmentId })
  return toListResponse(page, limit, offset)
}

export async function fetchExerciseById(exerciseId: string): Promise<ExerciseDbDetailResponse> {
  const info = await request<WgerExerciseInfo>(`/exerciseinfo/${exerciseId}/`, {
    language: ENGLISH_LANGUAGE_ID,
  })
  return { success: true, data: mapWgerExercise(info) }
}

/** Client-side name matching — paginates through wger exercise list. */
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

  const matches: ExerciseDbSearchResponse['data'] = []
  const limit = 50
  let offset = 0

  for (let page = 0; page < 40; page++) {
    const result = await fetchExerciseInfoPage({ limit, offset })
    for (const raw of result.results) {
      const exercise = mapWgerExercise(raw)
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
    offset += limit
    if (offset >= result.count) break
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
  const data = await request<WgerPaginated<{ id: number; name: string }>>('/exercisecategory/', { limit: 100 })
  return {
    success: true,
    data: data.results.map((c) => ({ name: c.name })),
  }
}

export async function fetchEquipments(): Promise<ExerciseDbNameListResponse> {
  const data = await request<WgerPaginated<{ id: number; name: string }>>('/equipment/', { limit: 100 })
  return {
    success: true,
    data: data.results.map((e) => ({ name: e.name })),
  }
}

export async function fetchMuscles(): Promise<ExerciseDbNameListResponse> {
  const data = await request<WgerPaginated<{ id: number; name: string; name_en: string }>>('/muscle/', { limit: 100 })
  return {
    success: true,
    data: data.results.map((m) => ({ name: m.name_en || m.name })),
  }
}

export async function fetchAllExercises(params: Omit<ExerciseListParams, 'after' | 'before'> = {}) {
  const all: ExerciseDbListResponse['data'] = []
  const limit = 50
  let offset = 0
  let total = Infinity

  let categoryId: number | undefined
  if (params.bodyParts) {
    categoryId = await resolveCategoryId(params.bodyParts)
  }

  while (offset < total) {
    const page = await fetchExerciseInfoPage({ limit, offset, categoryId })
    total = page.count
    all.push(...page.results.map(mapWgerExercise))
    offset += limit
    if (offset >= total) break
  }

  return all
}

/** Resolve legacy slug / ExerciseDB IDs to wger numeric IDs. */
export async function resolveExerciseDbId(exerciseId: string, hintName?: string): Promise<string | null> {
  const id = String(exerciseId).trim()
  if (!id) return null

  if (/^\d+$/.test(id)) {
    return id
  }

  const cached = nameIndexCache.get(id.toLowerCase())
  if (cached) return cached

  const legacy = getExerciseById(id)
  if (legacy) {
    const wgerId = await searchWgerExerciseIdByName(legacy.name)
    if (wgerId) {
      nameIndexCache.set(id.toLowerCase(), wgerId)
      return wgerId
    }
  }

  if (hintName) {
    const wgerId = await searchWgerExerciseIdByName(hintName)
    if (wgerId) {
      nameIndexCache.set(id.toLowerCase(), wgerId)
      return wgerId
    }
  }

  const displayName = slugToDisplayName(id)
  if (displayName) {
    const wgerId = await searchWgerExerciseIdByName(displayName)
    if (wgerId) {
      nameIndexCache.set(id.toLowerCase(), wgerId)
      return wgerId
    }
  }

  const term = id.replace(/-/g, ' ').toLowerCase().trim()
  const termCached = nameIndexCache.get(term)
  if (termCached) return termCached

  const { data } = await searchExercisesDb(term)
  const match = data[0]
  if (match) {
    nameIndexCache.set(term, match.exerciseId)
    nameIndexCache.set(id.toLowerCase(), match.exerciseId)
    return match.exerciseId
  }

  return null
}

/** Resolve any stored exercise ID to full exercise data (wger API + local fallback). */
export async function resolveExerciseData(
  exerciseId: string,
  hintName?: string,
): Promise<ExerciseDbExercise | null> {
  const id = String(exerciseId).trim()
  if (!id) return null

  try {
    const resolvedId = await resolveExerciseDbId(id, hintName)
    if (resolvedId) {
      const res = await fetchExerciseById(resolvedId)
      return res.data
    }
  } catch {
    // Fall through to local library
  }

  const legacy = getExerciseById(id)
  if (legacy) return mapLegacyExerciseToDb(legacy)

  if (hintName) {
    try {
      const wgerId = await searchWgerExerciseIdByName(hintName)
      if (wgerId) {
        const res = await fetchExerciseById(wgerId)
        return res.data
      }
    } catch {
      // No wger match
    }
  }

  return null
}

/** Client-side filter helper for library search. */
export function filterExercisesByName<T extends { name: string }>(exercises: T[], query: string): T[] {
  const term = query.trim().toLowerCase()
  if (!term) return exercises
  return exercises.filter((e) => e.name.toLowerCase().includes(term))
}
