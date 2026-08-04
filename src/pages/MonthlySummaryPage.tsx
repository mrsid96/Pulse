import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { ShareCard } from '@/components/gamification/ShareCard'
import { PageHeader } from '@/components/common/PageHeader'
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
  if (!summary || !user) return null

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <PageHeader
        title="Monthly Summary"
        subtitle={`Your fitness recap for ${summary.month}`}
        backTo="/profile"
      />
      <ShareCard
        summary={summary}
        userName={user.displayName || 'Athlete'}
        userId={user.uid}
        photoURL={user.photoURL}
        level={level}
      />
    </div>
  )
}
