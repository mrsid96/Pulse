import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Flame, Trophy, Dumbbell } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/PageHeader'
import { XPBar } from '@/components/gamification/XPBar'
import { LevelBadge } from '@/components/gamification/LevelBadge'
import { useAuth } from '@/features/auth/AuthContext'
import { getUserProfileById, getUserStats } from '@/services/firestore/users'
import { getUserAchievements, getWorkoutHistory } from '@/services/firestore'
import { getWeeklyWorkoutCount } from '@/services/gamification/streak'
import { ACHIEVEMENTS } from '@/constants'
import type { UserProfile } from '@/types'
import type { UserStats } from '@/types/gamification'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function FriendProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [stats, setStats] = useState<UserStats | null>(null)
  const [weeklyWorkouts, setWeeklyWorkouts] = useState(0)
  const [achievementIds, setAchievementIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    async function load() {
      try {
        const p = await getUserProfileById(id!)
        setProfile(p)
        const s = await getUserStats(id!)
        setStats(s)
        const history = await getWorkoutHistory(id!)
        setWeeklyWorkouts(getWeeklyWorkoutCount(history))
        const achievements = await getUserAchievements(id!)
        setAchievementIds(achievements.map((a) => a.achievementId))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <PageSkeleton />
  if (!profile || !stats) return <div className="text-center py-20">User not found</div>

  const isSelf = user?.uid === id

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <PageHeader title="Friend Profile" backTo="/friends" />

      <div className="flex items-center gap-4">
        {profile.photoURL ? (
          <img src={profile.photoURL} alt="" className="h-20 w-20 rounded-full" />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
            {profile.name[0]}
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold">{profile.name}</h1>
          <p className="text-muted-foreground">@{profile.username}</p>
          <LevelBadge level={stats.level} />
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <XPBar xp={stats.xp} level={stats.level} />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 text-center">
            <Flame className="h-6 w-6 mx-auto text-orange-500 mb-1" />
            <p className="text-2xl font-bold">{stats.currentStreak}</p>
            <p className="text-xs text-muted-foreground">Current Streak</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Trophy className="h-6 w-6 mx-auto text-yellow-500 mb-1" />
            <p className="text-2xl font-bold">{stats.longestStreak}</p>
            <p className="text-xs text-muted-foreground">Longest Streak</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Dumbbell className="h-6 w-6 mx-auto text-primary mb-1" />
            <p className="text-2xl font-bold">{stats.totalWorkouts}</p>
            <p className="text-xs text-muted-foreground">Workouts</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Weekly Progress</CardTitle></CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{weeklyWorkouts} workouts this week</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Achievements</CardTitle></CardHeader>
        <CardContent>
          {achievementIds.length === 0 ? (
            <p className="text-sm text-muted-foreground">No achievements yet</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {achievementIds.slice(0, 12).map((aid) => {
                const a = ACHIEVEMENTS.find((x) => x.id === aid)
                return a ? (
                  <Badge key={aid} variant="default">
                    {a.icon} {a.name}
                  </Badge>
                ) : null
              })}
              {achievementIds.length > 12 && (
                <Badge variant="default">+{achievementIds.length - 12} more</Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {isSelf && (
        <p className="text-sm text-muted-foreground text-center">This is your profile</p>
      )}
    </div>
  )
}
