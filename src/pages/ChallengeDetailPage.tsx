import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/services/firebase/config'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/PageHeader'
import { useAuth } from '@/features/auth/AuthContext'
import { getChallengeLabel } from '@/services/firestore/challenges'
import { getUserProfilesByIds, getUserStats } from '@/services/firestore/users'
import { getWorkoutHistory } from '@/services/firestore'
import { calculateStreak } from '@/services/gamification/streak'
import type { Challenge } from '@/types/social'
import { formatDate } from '@/utils/format'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function ChallengeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [scores, setScores] = useState<{ userId: string; name: string; score: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    async function load() {
      try {
        const snap = await getDoc(doc(db, 'challenges', id!))
        if (!snap.exists()) return
        const c = { ...snap.data(), id: snap.id } as Challenge
        setChallenge(c)

        const profiles = await getUserProfilesByIds(c.participants)
        const participantScores = await Promise.all(c.participants.map(async (pid) => {
          const stats = await getUserStats(pid)
          const history = await getWorkoutHistory(pid)
          let score = 0
          switch (c.type) {
            case 'highest_xp': score = stats.xp; break
            case 'most_workouts': score = history.length; break
            case 'longest_streak': score = calculateStreak(history); break
            case 'most_minutes': score = history.reduce((s, h) => s + h.duration, 0); break
            case 'first_to_workouts': score = history.length; break
          }
          return { userId: pid, name: profiles.get(pid)?.name || 'User', score }
        }))
        participantScores.sort((a, b) => b.score - a.score)
        setScores(participantScores)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <PageSkeleton />
  if (!challenge) return <div className="text-center py-20">Challenge not found</div>

  const daysLeft = Math.max(0, Math.ceil(
    (new Date(challenge.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  ))

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <PageHeader title="Challenge Detail" backTo="/challenges" />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{getChallengeLabel(challenge.type)}</CardTitle>
          <Badge>{challenge.status}</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-muted-foreground">Start:</span> {formatDate(challenge.startDate)}</div>
            <div><span className="text-muted-foreground">End:</span> {formatDate(challenge.endDate)}</div>
            <div><span className="text-muted-foreground">Days Left:</span> {daysLeft}</div>
            <div><span className="text-muted-foreground">Reward:</span> 250 XP</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Rankings</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {scores.map((s, i) => (
            <div
              key={s.userId}
              className={`flex items-center justify-between rounded-lg border p-3 ${
                s.userId === user?.uid ? 'border-primary/50 bg-primary/5' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-bold text-lg">#{i + 1}</span>
                <span className="font-medium">
                  {s.name}
                  {s.userId === user?.uid && ' (You)'}
                  {challenge.winner === s.userId && ' 🏆'}
                </span>
              </div>
              <span className="font-bold">{s.score}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
