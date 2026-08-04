import { useEffect, useState } from 'react'
import { UserPlus, Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { FriendCard } from '@/features/friends/FriendCard'
import { UserSearch } from '@/features/friends/UserSearch'
import {
  getFriendIds, getIncomingRequests, getOutgoingRequests,
  sendFriendRequest, respondToFriendRequest, removeFriend,
} from '@/services/firestore/friends'
import { getUserProfilesByIds, getUserStats } from '@/services/firestore/users'
import { onFriendAccepted } from '@/services/gamification/events'
import type { FriendRequest } from '@/types/social'
import type { UserStats } from '@/types/gamification'
import type { UserProfile } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'
import { useNavigate } from 'react-router-dom'

export default function FriendsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [friendProfiles, setFriendProfiles] = useState<Map<string, UserProfile>>(new Map())
  const [friendStats, setFriendStats] = useState<Map<string, UserStats>>(new Map())
  const [incoming, setIncoming] = useState<FriendRequest[]>([])
  const [outgoing, setOutgoing] = useState<FriendRequest[]>([])
  const [incomingProfiles, setIncomingProfiles] = useState<Map<string, UserProfile>>(new Map())
  const [friendIds, setFriendIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!user) return
    loadFriends()
  }, [user])

  async function loadFriends() {
    if (!user) return
    try {
      const ids = await getFriendIds(user.uid)
      setFriendIds(ids)
      setFriendProfiles(await getUserProfilesByIds(ids))

      const statsMap = new Map<string, UserStats>()
      await Promise.all(ids.map(async (id) => {
        statsMap.set(id, await getUserStats(id))
      }))
      setFriendStats(statsMap)

      const inc = await getIncomingRequests(user.uid)
      setIncoming(inc)
      setOutgoing(await getOutgoingRequests(user.uid))

      if (inc.length > 0) {
        setIncomingProfiles(await getUserProfilesByIds(inc.map((r) => r.senderId)))
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSendRequest(receiverId: string) {
    if (!user) return
    try {
      await sendFriendRequest(user.uid, receiverId)
      setMessage('Friend request sent! They can accept it on their Friends page or Notifications.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to send request')
    }
  }

  async function handleAccept(requestId: string) {
    if (!user) return
    try {
      await respondToFriendRequest(requestId, 'accepted', user.uid)
      await onFriendAccepted(user.uid)
      await loadFriends()
      setMessage('Friend added!')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to accept')
    }
  }

  async function handleReject(requestId: string) {
    if (!user) return
    await respondToFriendRequest(requestId, 'rejected', user.uid)
    await loadFriends()
  }

  async function handleRemove(friendId: string) {
    if (!user) return
    await removeFriend(user.uid, friendId)
    await loadFriends()
  }

  if (loading) return <PageSkeleton />

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Friends</h1>
          <p className="text-muted-foreground">Search by name, @username, or email</p>
        </div>
        {incoming.length > 0 && (
          <Link to="/notifications">
            <Button variant="outline" size="sm" className="gap-2">
              <Bell className="h-4 w-4" />
              {incoming.length} pending
            </Button>
          </Link>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> Find Friends</CardTitle>
        </CardHeader>
        <CardContent>
          <UserSearch
            currentUserId={user!.uid}
            excludeIds={friendIds}
            onSendRequest={handleSendRequest}
          />
          {message && <p className="text-sm text-muted-foreground mt-3">{message}</p>}
        </CardContent>
      </Card>

      {incoming.length > 0 && (
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle>Friend Requests ({incoming.length})</CardTitle>
            <p className="text-sm text-muted-foreground">Accept requests here or via Notifications</p>
          </CardHeader>
          <CardContent className="space-y-2">
            {incoming.map((req) => {
              const sender = incomingProfiles.get(req.senderId)
              return (
                <div key={req.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    {sender?.photoURL ? (
                      <img src={sender.photoURL} alt="" className="h-10 w-10 rounded-full" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                        {sender?.name[0] || '?'}
                      </div>
                    )}
                    <div>
                      <p className="font-medium">{sender?.name || 'User'}</p>
                      {sender?.username && <p className="text-xs text-muted-foreground">@{sender.username}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleAccept(req.id)}>Accept</Button>
                    <Button size="sm" variant="outline" onClick={() => handleReject(req.id)}>Reject</Button>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      {outgoing.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Pending Sent ({outgoing.length})</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{outgoing.length} request(s) awaiting response</p>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="text-lg font-semibold mb-3">Your Friends ({friendIds.length})</h2>
        {friendIds.length === 0 ? (
          <p className="text-sm text-muted-foreground">No friends yet. Search above to add friends!</p>
        ) : (
          <div className="space-y-2">
            {friendIds.map((id) => {
              const profile = friendProfiles.get(id)
              const stats = friendStats.get(id)
              if (!profile || !stats) return null
              return (
                <FriendCard
                  key={id}
                  profile={profile}
                  stats={stats}
                  onRemove={handleRemove}
                  onChallenge={(uid) => navigate(`/challenges?challenge=${uid}`)}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
