import type { Gender } from '@/types'

export type BmiCategory =
  | 'severe_thinness'
  | 'moderate_thinness'
  | 'mild_thinness'
  | 'normal'
  | 'overweight'
  | 'obese_1'
  | 'obese_2'
  | 'obese_3'

export interface BmiCategoryInfo {
  id: BmiCategory
  label: string
  color: string
  riskTier: string
  min: number
  max: number
}

export const BMI_CATEGORIES: BmiCategoryInfo[] = [
  { id: 'severe_thinness', label: 'Severe Thinness', color: '#1d4ed8', riskTier: 'High risk of undernutrition', min: 0, max: 16 },
  { id: 'moderate_thinness', label: 'Moderate Thinness', color: '#3b82f6', riskTier: 'Moderate risk', min: 16, max: 17 },
  { id: 'mild_thinness', label: 'Mild Thinness', color: '#60a5fa', riskTier: 'Mild risk', min: 17, max: 18.5 },
  { id: 'normal', label: 'Healthy Weight', color: '#22c55e', riskTier: 'Lowest risk profile', min: 18.5, max: 25 },
  { id: 'overweight', label: 'Overweight', color: '#f59e0b', riskTier: 'Increased health risk', min: 25, max: 30 },
  { id: 'obese_1', label: 'Obesity Class I', color: '#f97316', riskTier: 'High risk', min: 30, max: 35 },
  { id: 'obese_2', label: 'Obesity Class II', color: '#ef4444', riskTier: 'Very high risk', min: 35, max: 40 },
  { id: 'obese_3', label: 'Obesity Class III', color: '#b91c1c', riskTier: 'Extremely high risk', min: 40, max: 60 },
]

export const BMI_MIN = 15
export const BMI_MAX = 45

export interface BmiResult {
  bmi: number
  category: BmiCategoryInfo
  bodyFatEstimate: number | null
  meterPosition: number
  isValid: boolean
  validationMessage?: string
}

export function calculateBmi(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100
  if (heightM <= 0) return 0
  return weightKg / (heightM * heightM)
}

export function getBmiCategory(bmi: number): BmiCategoryInfo {
  if (bmi < 16) return BMI_CATEGORIES[0]
  if (bmi < 17) return BMI_CATEGORIES[1]
  if (bmi < 18.5) return BMI_CATEGORIES[2]
  if (bmi < 25) return BMI_CATEGORIES[3]
  if (bmi < 30) return BMI_CATEGORIES[4]
  if (bmi < 35) return BMI_CATEGORIES[5]
  if (bmi < 40) return BMI_CATEGORIES[6]
  return BMI_CATEGORIES[7]
}

export function bmiToMeterPosition(bmi: number): number {
  const clamped = Math.max(BMI_MIN, Math.min(BMI_MAX, bmi))
  return ((clamped - BMI_MIN) / (BMI_MAX - BMI_MIN)) * 100
}

export function estimateBodyFat(bmi: number, age: number, gender: Gender): number | null {
  if (gender === 'other' || gender === 'prefer_not_to_say') return null
  const base = 1.2 * bmi + 0.23 * age
  return gender === 'male' ? base - 16.2 : base - 5.4
}

export function validateBodyMetrics(heightCm: number, weightKg: number): { valid: boolean; message?: string } {
  const bmi = calculateBmi(weightKg, heightCm)
  if (bmi < 10) return { valid: false, message: 'This BMI is below a realistic human range. Please check your height and weight.' }
  if (bmi > 60) return { valid: false, message: 'This BMI is above a realistic human range. Please check your height and weight.' }
  return { valid: true }
}

export function getBmiResult(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender,
): BmiResult {
  const bmi = calculateBmi(weightKg, heightCm)
  const category = getBmiCategory(bmi)
  const validation = validateBodyMetrics(heightCm, weightKg)

  return {
    bmi,
    category,
    bodyFatEstimate: estimateBodyFat(bmi, age, gender),
    meterPosition: bmiToMeterPosition(bmi),
    isValid: validation.valid,
    validationMessage: validation.message,
  }
}
