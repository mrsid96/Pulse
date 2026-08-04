import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { useTheme } from '@/hooks/useTheme'
import { updateUserPreferences } from '@/services/firestore'
import { WORKOUT_TIME_OPTIONS, DAYS_OF_WEEK, DAY_LABELS, EQUIPMENT_OPTIONS } from '@/constants'
import { cn } from '@/utils/cn'
import type { DayOfWeek, Equipment, ThemeMode, UnitSystem } from '@/types'

export default function SettingsPage() {
  const { user, preferences, setPreferences } = useAuth()
  const { theme, setTheme } = useTheme()
  const [weight, setWeight] = useState(preferences?.weight?.toString() || '')
  const [maxTime, setMaxTime] = useState(preferences?.maxWorkoutTime || 45)
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(preferences?.unitSystem || 'metric')
  const [workoutDays, setWorkoutDays] = useState<DayOfWeek[]>(preferences?.workoutDays || [])
  const [equipment, setEquipment] = useState<Equipment[]>(preferences?.equipment || [])
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!user || !preferences) return
    setSaving(true)
    const updates = {
      weight: parseFloat(weight) || preferences.weight,
      maxWorkoutTime: maxTime,
      unitSystem,
      workoutDays,
      equipment,
      theme: theme as ThemeMode,
    }
    await updateUserPreferences(user.uid, updates)
    setPreferences({ ...preferences, ...updates })
    setSaving(false)
  }

  function toggleDay(day: DayOfWeek) {
    setWorkoutDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    )
  }

  function toggleEquipment(eq: Equipment) {
    setEquipment((prev) =>
      prev.includes(eq) ? prev.filter((e) => e !== eq) : [...prev, eq],
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Settings" backTo="/profile" />

      <Card>
        <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Weight (kg)</label>
            <Input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Workout Preferences</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Workout Days</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((day) => (
                <button
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={cn(
                    'rounded-lg border px-3 py-2 text-sm cursor-pointer',
                    workoutDays.includes(day) ? 'border-primary bg-primary/10' : 'border-border',
                  )}
                >
                  {DAY_LABELS[day].slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Max Workout Time</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {WORKOUT_TIME_OPTIONS.map((time) => (
                <button
                  key={time}
                  onClick={() => setMaxTime(time)}
                  className={cn(
                    'rounded-lg border px-4 py-2 text-sm cursor-pointer',
                    maxTime === time ? 'border-primary bg-primary/10' : 'border-border',
                  )}
                >
                  {time} min
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Equipment</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => toggleEquipment(opt.value)}
                  className={cn(
                    'rounded-lg border px-3 py-2 text-sm cursor-pointer',
                    equipment.includes(opt.value) ? 'border-primary bg-primary/10' : 'border-border',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Appearance</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Theme</label>
            <div className="mt-2 flex gap-2">
              {(['light', 'dark', 'system'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={cn(
                    'flex-1 rounded-lg border p-3 text-sm capitalize cursor-pointer',
                    theme === t ? 'border-primary bg-primary/10' : 'border-border',
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Units</label>
            <div className="mt-2 flex gap-2">
              {(['metric', 'imperial'] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => setUnitSystem(u)}
                  className={cn(
                    'flex-1 rounded-lg border p-3 text-sm capitalize cursor-pointer',
                    unitSystem === u ? 'border-primary bg-primary/10' : 'border-border',
                  )}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full" size="lg">
        {saving ? 'Saving...' : 'Save Settings'}
      </Button>
    </div>
  )
}
