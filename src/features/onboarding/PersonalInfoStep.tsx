import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/ui/input'
import { cn } from '@/utils/cn'
import { getBmiResult, BMI_CATEGORIES, BMI_MIN, BMI_MAX, bmiToMeterPosition } from '@/utils/bmi'
import type { Gender } from '@/types'

const schema = z.object({
  age: z.coerce.number().min(13).max(100),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']),
  height: z.coerce.number().min(100).max(250),
  weight: z.coerce.number().min(30).max(300),
})

export type PersonalInfoValues = z.infer<typeof schema>

interface PersonalInfoStepProps {
  defaultValues: PersonalInfoValues
  onSubmit: (values: PersonalInfoValues) => void
}

const BMI_SEGMENT_FLEX = [1, 1, 1.5, 6.5, 5, 5, 5, 5]

export function PersonalInfoStep({ defaultValues, onSubmit }: PersonalInfoStepProps) {
  const form = useForm<PersonalInfoValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onChange',
  })

  const values = useWatch({ control: form.control })
  const height = Number(values.height) || defaultValues.height
  const weight = Number(values.weight) || defaultValues.weight
  const age = Number(values.age) || defaultValues.age
  const gender = (values.gender || defaultValues.gender) as Gender

  const bmiResult = getBmiResult(weight, height, age, gender)
  const meterLeft = `${bmiToMeterPosition(bmiResult.bmi)}%`

  function handleFormSubmit(formValues: PersonalInfoValues) {
    const result = getBmiResult(formValues.weight, formValues.height, formValues.age, formValues.gender as Gender)
    if (!result.isValid) return
    onSubmit(formValues)
  }

  return (
    <form id="personal-form" onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-5">
      <div>
        <label className="text-sm font-medium">Gender</label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {([
            { value: 'male', label: 'Male' },
            { value: 'female', label: 'Female' },
          ] as const).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => form.setValue('gender', opt.value, { shouldValidate: true })}
              className={cn(
                'rounded-lg border p-3 text-sm font-medium transition-colors cursor-pointer',
                gender === opt.value ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:bg-accent',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium">Age</label>
          <Input type="number" min={13} max={100} className="mt-1.5" {...form.register('age')} />
          <p className="mt-1 text-xs text-muted-foreground">years</p>
        </div>
        <div>
          <label className="text-sm font-medium">Height</label>
          <Input type="number" min={100} max={250} className="mt-1.5" {...form.register('height')} />
          <p className="mt-1 text-xs text-muted-foreground">centimeters</p>
        </div>
        <div>
          <label className="text-sm font-medium">Weight</label>
          <Input type="number" min={30} max={300} className="mt-1.5" {...form.register('weight')} />
          <p className="mt-1 text-xs text-muted-foreground">kilograms</p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">BMI</p>
            <p className="text-3xl font-bold tabular-nums" style={{ color: bmiResult.category.color }}>
              {bmiResult.bmi.toFixed(1)}
            </p>
          </div>
          <div className="text-right">
            <span
              className="inline-block rounded-full px-2.5 py-1 text-xs font-medium"
              style={{ backgroundColor: `${bmiResult.category.color}20`, color: bmiResult.category.color }}
            >
              {bmiResult.category.label}
            </span>
            <p className="mt-1 text-[10px] text-muted-foreground">{bmiResult.category.riskTier}</p>
          </div>
        </div>

        {!bmiResult.isValid && (
          <p className="mb-3 text-xs text-destructive">{bmiResult.validationMessage}</p>
        )}

        <div className="relative mx-2 my-4 h-4">
          <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 overflow-hidden rounded-full">
            <div className="flex h-full">
              {BMI_CATEGORIES.map((cat, i) => (
                <div
                  key={cat.id}
                  className="h-full"
                  style={{
                    flex: BMI_SEGMENT_FLEX[i],
                    backgroundColor: `${cat.color}cc`,
                  }}
                />
              ))}
            </div>
          </div>
          <div
            className="absolute top-1/2 z-10 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground shadow-md transition-[left] duration-300"
            style={{ left: meterLeft }}
          />
        </div>

        <div className="flex justify-between px-1 text-[10px] text-muted-foreground">
          <span>{BMI_MIN}</span>
          <span>18.5</span>
          <span>25</span>
          <span>30</span>
          <span>35</span>
          <span>{BMI_MAX}</span>
        </div>
      </div>
    </form>
  )
}
