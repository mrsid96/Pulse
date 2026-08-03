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
