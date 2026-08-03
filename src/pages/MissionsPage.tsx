import { useEffect, useState } from 'react'
import { Target } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/features/auth/AuthContext'
import { MissionCard } from '@/features/missions/MissionCard'
import { getDailyMissions, getWeeklyChallenge } from '@/services/firestore/missions'
import type { DailyMission, WeeklyChallenge } from '@/types/gamification'
import { PageSkeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'

export default function MissionsPage() {
  const { user } = useAuth()
  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>([])
  const [weeklyChallenge, setWeeklyChallenge] = useState<WeeklyChallenge | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    async function load() {
      try {
        setDailyMissions(await getDailyMissions(user!.uid))
        setWeeklyChallenge(await getWeeklyChallenge(user!.uid))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (loading) return <PageSkeleton />

  const weeklyProgress = weeklyChallenge
    ? Math.min(100, (weeklyChallenge.progress / weeklyChallenge.target) * 100)
    : 0

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Target className="h-6 w-6" /> Missions
        </h1>
        <p className="text-muted-foreground">Complete missions to earn bonus XP</p>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Daily Missions</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {dailyMissions.map((m) => (
            <MissionCard key={m.id} mission={m} />
          ))}
        </div>
      </div>

      {weeklyChallenge && (
        <Card>
          <CardHeader>
            <CardTitle>Weekly Challenge</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <div>
                <p className="font-medium">{weeklyChallenge.title}</p>
                <p className="text-sm text-muted-foreground">{weeklyChallenge.description}</p>
              </div>
              {weeklyChallenge.completed ? (
                <span className="text-green-500 font-medium">Completed!</span>
              ) : (
                <span className="text-primary font-medium">+{weeklyChallenge.xpReward} XP</span>
              )}
            </div>
            <Progress value={weeklyProgress} />
            <p className="text-xs text-muted-foreground text-right">
              {weeklyChallenge.progress} / {weeklyChallenge.target}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
