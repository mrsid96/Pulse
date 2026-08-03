import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Swords } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { ChallengeCard } from '@/features/challenges/ChallengeCard'
import {
  getUserChallenges, createChallenge, respondToChallenge, getChallengeLabel,
} from '@/services/firestore/challenges'
import { getFriendIds } from '@/services/firestore/friends'
import { getUserProfilesByIds } from '@/services/firestore/users'
import type { Challenge, ChallengeType } from '@/types/social'
import type { UserProfile } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'

const CHALLENGE_TYPES: ChallengeType[] = [
  'highest_xp', 'most_workouts', 'longest_streak', 'most_minutes', 'first_to_workouts',
]

const DURATIONS = [7, 14, 30] as const

export default function ChallengesPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [friends, setFriends] = useState<Map<string, UserProfile>>(new Map())
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [selectedFriend, setSelectedFriend] = useState(searchParams.get('challenge') || '')
  const [selectedType, setSelectedType] = useState<ChallengeType>('most_workouts')
  const [selectedDuration, setSelectedDuration] = useState<7 | 14 | 30>(7)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!user) return
    load()
  }, [user])

  async function load() {
    if (!user) return
    try {
      const ch = await getUserChallenges(user.uid)
      setChallenges(ch)
      const friendIds = await getFriendIds(user.uid)
      setFriends(await getUserProfilesByIds(friendIds))
      if (searchParams.get('challenge')) setShowCreate(true)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate() {
    if (!user || !selectedFriend) return
    try {
      await createChallenge(user.uid, selectedFriend, selectedType, selectedDuration)
      setMessage('Challenge sent!')
      setShowCreate(false)
      await load()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to create challenge')
    }
  }

  async function handleAccept(id: string) {
    if (!user) return
    try {
      await respondToChallenge(id, user.uid, true)
      await load()
    } catch (err) {
      console.error(err)
    }
  }

  if (loading) return <PageSkeleton />

  const active = challenges.filter((c) => ['pending', 'running', 'accepted'].includes(c.status))
  const completed = challenges.filter((c) => ['completed', 'expired'].includes(c.status))

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Swords className="h-6 w-6" /> Challenges
          </h1>
          <p className="text-muted-foreground">Compete with friends for XP</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}>New Challenge</Button>
      </div>

      {message && <p className="text-sm text-muted-foreground">{message}</p>}

      {showCreate && (
        <Card>
          <CardHeader><CardTitle>Create Challenge</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Friend</label>
              <select
                className="w-full mt-1 rounded-lg border bg-background p-2 text-sm"
                value={selectedFriend}
                onChange={(e) => setSelectedFriend(e.target.value)}
              >
                <option value="">Select a friend</option>
                {[...friends.entries()].map(([id, p]) => (
                  <option key={id} value={id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Type</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {CHALLENGE_TYPES.map((t) => (
                  <Button
                    key={t}
                    size="sm"
                    variant={selectedType === t ? 'default' : 'outline'}
                    onClick={() => setSelectedType(t)}
                  >
                    {getChallengeLabel(t)}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Duration</label>
              <div className="flex gap-2 mt-1">
                {DURATIONS.map((d) => (
                  <Button
                    key={d}
                    size="sm"
                    variant={selectedDuration === d ? 'default' : 'outline'}
                    onClick={() => setSelectedDuration(d)}
                  >
                    {d} days
                  </Button>
                ))}
              </div>
            </div>
            <Button onClick={handleCreate} disabled={!selectedFriend} className="w-full">
              Send Challenge
            </Button>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="text-lg font-semibold mb-3">Active ({active.length})</h2>
        {active.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active challenges</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {active.map((c) => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                currentUserId={user?.uid || ''}
                onAccept={handleAccept}
                onView={(id) => navigate(`/challenges/${id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {completed.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">History</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {completed.map((c) => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                currentUserId={user?.uid || ''}
                onView={(id) => navigate(`/challenges/${id}`)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
