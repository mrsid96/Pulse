/** Normalized exercise shape used across the app (mapped from wger API). */
export interface ExerciseDbMeta {
  total: number
  hasNextPage: boolean
  hasPreviousPage: boolean
  nextCursor?: string
  previousCursor?: string
}

export interface ExerciseDbExercise {
  exerciseId: string
  name: string
  gifUrl: string
  bodyParts?: string[]
  equipments?: string[]
  targetMuscles?: string[]
  secondaryMuscles?: string[]
  instructions?: string[]
}

export interface ExerciseDbListResponse {
  success: boolean
  meta: ExerciseDbMeta
  data: ExerciseDbExercise[]
}

export interface ExerciseDbDetailResponse {
  success: boolean
  data: ExerciseDbExercise
}

export interface ExerciseDbSearchResponse {
  success: boolean
  data: Pick<ExerciseDbExercise, 'exerciseId' | 'name' | 'gifUrl'>[]
}

export interface ExerciseDbNameListResponse {
  success: boolean
  data: { name: string }[]
}

export interface ExerciseListParams {
  limit?: number
  after?: string
  before?: string
  bodyParts?: string
  equipments?: string
  muscles?: string
  search?: string
}

/** Raw wger API types */
export interface WgerPaginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface WgerCategory {
  id: number
  name: string
}

export interface WgerEquipment {
  id: number
  name: string
}

export interface WgerMuscle {
  id: number
  name: string
  name_en: string
  is_front: boolean
  image_url_main: string
  image_url_secondary: string
}

export interface WgerExerciseImage {
  id: number
  image: string
  thumbnails?: {
    small?: string
    medium?: string
  }
  is_main: boolean
}

export interface WgerExerciseTranslation {
  id: number
  name: string
  exercise: number
  description: string
  description_source?: string
  language: number
}

export interface WgerExerciseInfo {
  id: number
  uuid: string
  category: WgerCategory
  muscles: WgerMuscle[]
  muscles_secondary: WgerMuscle[]
  equipment: WgerEquipment[]
  images: WgerExerciseImage[]
  translations: WgerExerciseTranslation[]
}
