import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { getUserAchievements } from '@/services/firestore'
import { ACHIEVEMENTS } from '@/constants'
import { PageHeader } from '@/components/common/PageHeader'
import { AchievementCard } from '@/features/achievements/AchievementCard'
import { Button } from '@/components/ui/button'
import type { UserAchievement } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function AchievementsPage() {
  const { user, loading: authLoading } = useAuth()
  const [unlocked, setUnlocked] = useState<UserAchievement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setLoading(false)
      return
    }

    let cancelled = false

    getUserAchievements(user.uid)
      .then((a) => { if (!cancelled) setUnlocked(a) })
      .catch((err) => {
        console.error(err)
        if (!cancelled) setError('Failed to load achievements.')
      })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [user, authLoading])

  if (authLoading || loading) return <PageSkeleton />

  const unlockedMap = new Map(unlocked.map((u) => [u.achievementId, u]))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Achievements"
        subtitle={`${unlocked.length} of ${ACHIEVEMENTS.length} unlocked`}
      />

      {error && (
        <div className="text-center">
          <p className="text-muted-foreground">{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-2">Retry</Button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {ACHIEVEMENTS.map((achievement) => (
          <AchievementCard
            key={achievement.id}
            achievement={achievement}
            userAchievement={unlockedMap.get(achievement.id)}
          />
        ))}
      </div>
    </div>
  )
}
