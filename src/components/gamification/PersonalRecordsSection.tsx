import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDuration } from '@/utils/format'
import type { PersonalRecords } from '@/types/gamification'

const RECORD_LABELS: { key: keyof PersonalRecords; label: string; format: (v: number) => string }[] = [
  { key: 'longestWorkout', label: 'Longest Workout', format: (v) => formatDuration(v) },
  { key: 'fastestWorkout', label: 'Fastest Workout', format: (v) => formatDuration(v) },
  { key: 'longestStreak', label: 'Longest Streak', format: (v) => `${v} days` },
  { key: 'mostCalories', label: 'Most Calories', format: (v) => `${v} cal` },
  { key: 'bestWeekWorkouts', label: 'Best Week', format: (v) => `${v} workouts` },
  { key: 'mostMinutes', label: 'Most Minutes', format: (v) => formatDuration(v) },
]

interface PersonalRecordsSectionProps {
  records: PersonalRecords | null
}

export function PersonalRecordsSection({ records }: PersonalRecordsSectionProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {RECORD_LABELS.map(({ key, label, format }) => (
        <Card key={key}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{records ? format(records[key]) : '—'}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
