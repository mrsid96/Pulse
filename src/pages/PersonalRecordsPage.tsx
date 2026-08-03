import { useEffect, useState } from 'react'
import { Medal } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/features/auth/AuthContext'
import { getUserStats } from '@/services/firestore/users'
import { formatDuration } from '@/utils/format'
import type { PersonalRecords } from '@/types/gamification'
import { PageSkeleton } from '@/components/ui/skeleton'

const RECORD_LABELS: { key: keyof PersonalRecords; label: string; format: (v: number) => string }[] = [
  { key: 'longestWorkout', label: 'Longest Workout', format: (v) => formatDuration(v) },
  { key: 'fastestWorkout', label: 'Fastest Workout', format: (v) => formatDuration(v) },
  { key: 'longestStreak', label: 'Longest Streak', format: (v) => `${v} days` },
  { key: 'mostCalories', label: 'Most Calories (single)', format: (v) => `${v} cal` },
  { key: 'bestWeekWorkouts', label: 'Best Week', format: (v) => `${v} workouts` },
  { key: 'mostMinutes', label: 'Most Minutes (single)', format: (v) => formatDuration(v) },
]

export default function PersonalRecordsPage() {
  const { user } = useAuth()
  const [records, setRecords] = useState<PersonalRecords | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    getUserStats(user.uid).then((stats) => {
      setRecords(stats.personalRecords)
      setLoading(false)
    })
  }, [user])

  if (loading) return <PageSkeleton />

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Medal className="h-6 w-6 text-yellow-500" /> Personal Records
        </h1>
        <p className="text-muted-foreground">Your all-time bests</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {RECORD_LABELS.map(({ key, label, format }) => (
          <Card key={key}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {records ? format(records[key]) : '—'}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
