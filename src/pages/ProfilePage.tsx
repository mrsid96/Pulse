import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Settings, Award, Heart, Calendar, BarChart2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import {
  getWorkoutHistory, getUserAchievements, getActiveWorkoutPlan, getWorkoutDays, getUserProfile,
} from '@/services/firestore'
import { getUserStats } from '@/services/firestore/users'
import { XPBar } from '@/components/gamification/XPBar'
import { LevelBadge } from '@/components/gamification/LevelBadge'
import { PersonalRecordsSection } from '@/components/gamification/PersonalRecordsSection'
import { HeatmapSection } from '@/components/gamification/HeatmapSection'
import type { UserStats } from '@/types/gamification'
import { ACHIEVEMENTS } from '@/constants'
import { capitalize } from '@/utils/format'
import type { WorkoutHistoryEntry, UserAchievement, WorkoutDay, UserProfile } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function ProfilePage() {
  const { user, preferences } = useAuth()
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>([])
  const [days, setDays] = useState<WorkoutDay[]>([])
  const [achievements, setAchievements] = useState<UserAchievement[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    async function load() {
      try {
        const [h, a, s, p, plan] = await Promise.all([
          getWorkoutHistory(user!.uid),
          getUserAchievements(user!.uid),
          getUserStats(user!.uid),
          getUserProfile(user!.uid),
          getActiveWorkoutPlan(user!.uid),
        ])
        setHistory(h)
        setAchievements(a)
        setStats(s)
        setProfile(p)
        if (plan) setDays(await getWorkoutDays(plan.id, user!.uid))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (loading) return <PageSkeleton />

  const totalWorkouts = history.length
  const totalCalories = history.reduce((s, h) => s + h.calories, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        {user?.photoURL ? (
          <img src={user.photoURL} alt="" className="h-20 w-20 rounded-full" />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
            {user?.displayName?.[0] || 'U'}
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold">{user?.displayName}</h1>
          {profile?.username && (
            <p className="text-muted-foreground">@{profile.username}</p>
          )}
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          {stats && <div className="mt-1"><LevelBadge level={stats.level} /></div>}
        </div>
      </div>

      {stats && (
        <Card>
          <CardContent className="p-4">
            <XPBar xp={stats.xp} level={stats.level} />
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{preferences?.weight || '—'} kg</p>
            <p className="text-xs text-muted-foreground">Current Weight</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{totalWorkouts}</p>
            <p className="text-xs text-muted-foreground">Workouts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{totalCalories}</p>
            <p className="text-xs text-muted-foreground">Calories Burned</p>
          </CardContent>
        </Card>
      </div>

      {preferences && (
        <Card>
          <CardHeader><CardTitle>Goals</CardTitle></CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            <div><span className="text-muted-foreground">Goal: </span>{capitalize(preferences.goal.replace(/_/g, ' '))}</div>
            <div><span className="text-muted-foreground">Timeline: </span>{preferences.goalTimeline} days</div>
            <div><span className="text-muted-foreground">Frequency: </span>{preferences.workoutFrequency} days/week</div>
            <div><span className="text-muted-foreground">Duration: </span>{preferences.maxWorkoutTime} min</div>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="text-lg font-semibold mb-3">Personal Records</h2>
        <PersonalRecordsSection records={stats?.personalRecords ?? null} />
      </div>

      <HeatmapSection history={history} days={days} />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2"><Award className="h-5 w-5" /> Achievements</CardTitle>
          <Link to="/achievements"><Button variant="ghost" size="sm">View All</Button></Link>
        </CardHeader>
        <CardContent>
          {achievements.length === 0 ? (
            <p className="text-sm text-muted-foreground">Complete workouts to unlock achievements.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {achievements.slice(0, 4).map((ua) => {
                const a = ACHIEVEMENTS.find((x) => x.id === ua.achievementId)
                if (!a) return null
                return (
                  <Badge key={ua.id} variant="success" className="px-3 py-1.5">
                    {a.icon} {a.name}
                  </Badge>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link to="/profile/settings"><Button variant="outline" className="w-full justify-start"><Settings className="mr-2 h-4 w-4" /> Settings</Button></Link>
        <Link to="/profile/favorites"><Button variant="outline" className="w-full justify-start"><Heart className="mr-2 h-4 w-4" /> Favorites</Button></Link>
        <Link to="/profile/calendar"><Button variant="outline" className="w-full justify-start"><Calendar className="mr-2 h-4 w-4" /> Calendar</Button></Link>
        <Link to="/profile/monthly-summary"><Button variant="outline" className="w-full justify-start"><BarChart2 className="mr-2 h-4 w-4" /> Monthly Summary</Button></Link>
      </div>
    </div>
  )
}
