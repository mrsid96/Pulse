import { useEffect, useState } from 'react'
import { Calendar } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { ShareCard } from '@/components/gamification/ShareCard'
import { getWorkoutHistory, getActiveWorkoutPlan, getWorkoutDays, getUserAchievements } from '@/services/firestore'
import { getUserStats } from '@/services/firestore/users'
import { generateMonthlySummary } from '@/services/gamification/summary'
import type { MonthlySummary } from '@/types/gamification'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function MonthlySummaryPage() {
  const { user } = useAuth()
  const [summary, setSummary] = useState<MonthlySummary | null>(null)
  const [level, setLevel] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    async function load() {
      try {
        const [history, stats, achievements, plan] = await Promise.all([
          getWorkoutHistory(user!.uid),
          getUserStats(user!.uid),
          getUserAchievements(user!.uid),
          getActiveWorkoutPlan(user!.uid),
        ])
        const days = plan ? await getWorkoutDays(plan.id, user!.uid) : []
        const monthAchievements = achievements.filter((a) =>
          a.unlockedAt.startsWith(new Date().toISOString().slice(0, 7)),
        ).length
        setSummary(generateMonthlySummary(history, stats.xp, monthAchievements, days))
        setLevel(stats.level)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (loading) return <PageSkeleton />
  if (!summary) return null

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Calendar className="h-6 w-6" /> Monthly Summary
        </h1>
        <p className="text-muted-foreground">Your fitness recap for {summary.month}</p>
      </div>
      <ShareCard summary={summary} userName={user?.displayName || 'Athlete'} level={level} />
    </div>
  )
}
