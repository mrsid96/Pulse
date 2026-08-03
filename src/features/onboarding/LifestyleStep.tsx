import { useForm, useWatch, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Checkbox } from '@/components/ui/checkbox'

const schema = z.object({
  deskJob: z.boolean(),
  dailySteps: z.coerce.number().min(1000).max(20000),
  sleepHours: z.coerce.number().min(4).max(12),
  stressLevel: z.coerce.number().min(1).max(10),
})

export type LifestyleValues = z.infer<typeof schema>

interface LifestyleStepProps {
  defaultValues: LifestyleValues
  onSubmit: (values: LifestyleValues) => void
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit: string
  onChange: (v: number) => void
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium">{label}</label>
        <span className="text-sm font-semibold tabular-nums text-primary">
          {value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer accent-primary"
      />
      <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  )
}

export function LifestyleStep({ defaultValues, onSubmit }: LifestyleStepProps) {
  const form = useForm<LifestyleValues>({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const values = useWatch({ control: form.control })
  const dailySteps = Number(values.dailySteps) || defaultValues.dailySteps
  const sleepHours = Number(values.sleepHours) || defaultValues.sleepHours
  const stressLevel = Number(values.stressLevel) || defaultValues.stressLevel

  return (
    <form id="lifestyle-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <Controller
        name="deskJob"
        control={form.control}
        render={({ field }) => (
          <Checkbox
            id="desk-job"
            checked={field.value}
            onChange={field.onChange}
            label="I have a desk job"
          />
        )}
      />

      <SliderField
        label="Average Daily Steps"
        value={dailySteps}
        min={1000}
        max={20000}
        step={500}
        unit=""
        onChange={(v) => form.setValue('dailySteps', v, { shouldValidate: true })}
      />

      <SliderField
        label="Sleep Hours"
        value={sleepHours}
        min={4}
        max={12}
        step={0.5}
        unit="h"
        onChange={(v) => form.setValue('sleepHours', v, { shouldValidate: true })}
      />

      <SliderField
        label="Stress Level"
        value={stressLevel}
        min={1}
        max={10}
        step={1}
        unit="/10"
        onChange={(v) => form.setValue('stressLevel', v, { shouldValidate: true })}
      />
    </form>
  )
}
