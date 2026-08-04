import { useEffect, useState } from 'react'
import { Trophy } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { LeaderboardTable } from '@/features/leaderboard/LeaderboardTable'
import { getFriendIds } from '@/services/firestore/friends'
import { getUserProfilesByIds, getUserStats } from '@/services/firestore/users'
import { getWorkoutHistory } from '@/services/firestore'
import { buildLeaderboard } from '@/services/leaderboard'
import type { LeaderboardEntry, LeaderboardPeriod } from '@/types/social'
import type { UserStats } from '@/types/gamification'
import type { WorkoutHistoryEntry } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'

const PERIODS: { value: LeaderboardPeriod; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'allTime', label: 'All Time' },
]

export default function LeaderboardPage() {
  const { user } = useAuth()
  const [period, setPeriod] = useState<LeaderboardPeriod>('weekly')
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    loadLeaderboard()
  }, [user, period])

  async function loadLeaderboard() {
    if (!user) return
    setLoading(true)
    try {
      const friendIds = await getFriendIds(user.uid)
      const allIds = [user.uid, ...friendIds]
      const profiles = await getUserProfilesByIds(allIds)

      const statsMap = new Map<string, UserStats>()
      const historyMap = new Map<string, WorkoutHistoryEntry[]>()
      await Promise.all(allIds.map(async (id) => {
        statsMap.set(id, await getUserStats(id))
        historyMap.set(id, await getWorkoutHistory(id))
      }))

      const board = buildLeaderboard(allIds, profiles, statsMap, historyMap, period, user.uid)
      setEntries(board)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <PageSkeleton />

  const myRank = entries.find((e) => e.userId === user?.uid)?.rank

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Trophy className="h-6 w-6 text-yellow-500" /> Leaderboard
        </h1>
        <p className="text-muted-foreground">Friends only · Ranked by XP</p>
      </div>

      {myRank && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Your Rank</p>
            <p className="text-3xl font-bold">#{myRank}</p>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2">
        {PERIODS.map((p) => (
          <Button
            key={p.value}
            variant={period === p.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPeriod(p.value)}
          >
            {p.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>{PERIODS.find((p) => p.value === period)?.label} Rankings</CardTitle></CardHeader>
        <CardContent>
          <LeaderboardTable entries={entries} currentUserId={user?.uid || ''} />
        </CardContent>
      </Card>
    </div>
  )
}
