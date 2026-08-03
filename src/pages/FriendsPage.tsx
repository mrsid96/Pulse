import { useEffect, useState } from 'react'
import { UserPlus, Search } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { FriendCard } from '@/features/friends/FriendCard'
import {
  getFriendIds, getIncomingRequests, getOutgoingRequests,
  sendFriendRequest, respondToFriendRequest, removeFriend,
} from '@/services/firestore/friends'
import { searchUsers, getUserProfilesByIds, getUserStats } from '@/services/firestore/users'
import { onFriendAccepted } from '@/services/gamification/events'
import type { UserProfile } from '@/types'
import type { FriendRequest } from '@/types/social'
import type { UserStats } from '@/types/gamification'
import { PageSkeleton } from '@/components/ui/skeleton'
import { useNavigate } from 'react-router-dom'

export default function FriendsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<UserProfile[]>([])
  const [friendProfiles, setFriendProfiles] = useState<Map<string, UserProfile>>(new Map())
  const [friendStats, setFriendStats] = useState<Map<string, UserStats>>(new Map())
  const [incoming, setIncoming] = useState<FriendRequest[]>([])
  const [outgoing, setOutgoing] = useState<FriendRequest[]>([])
  const [incomingProfiles, setIncomingProfiles] = useState<Map<string, UserProfile>>(new Map())
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!user) return
    loadFriends()
  }, [user])

  async function loadFriends() {
    if (!user) return
    try {
      const friendIds = await getFriendIds(user.uid)
      const profiles = await getUserProfilesByIds(friendIds)
      setFriendProfiles(profiles)

      const statsMap = new Map<string, UserStats>()
      await Promise.all(friendIds.map(async (id) => {
        statsMap.set(id, await getUserStats(id))
      }))
      setFriendStats(statsMap)

      const inc = await getIncomingRequests(user.uid)
      setIncoming(inc)
      const out = await getOutgoingRequests(user.uid)
      setOutgoing(out)

      const senderIds = inc.map((r) => r.senderId)
      if (senderIds.length > 0) {
        setIncomingProfiles(await getUserProfilesByIds(senderIds))
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSearch() {
    if (!user || !searchTerm.trim()) return
    setSearching(true)
    setMessage('')
    try {
      const results = await searchUsers(searchTerm, user.uid)
      const friendIds = await getFriendIds(user.uid)
      const filtered = results.filter((r) => !friendIds.includes(r.uid))
      setSearchResults(filtered)
      if (filtered.length === 0) setMessage('No users found')
    } catch (err) {
      setMessage('Search failed')
      console.error(err)
    } finally {
      setSearching(false)
    }
  }

  async function handleSendRequest(receiverId: string) {
    if (!user) return
    try {
      await sendFriendRequest(user.uid, receiverId)
      setMessage('Friend request sent!')
      setSearchResults((prev) => prev.filter((r) => r.uid !== receiverId))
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
    try {
      await respondToFriendRequest(requestId, 'rejected', user.uid)
      await loadFriends()
    } catch (err) {
      console.error(err)
    }
  }

  async function handleRemove(friendId: string) {
    if (!user) return
    try {
      await removeFriend(user.uid, friendId)
      await loadFriends()
    } catch (err) {
      console.error(err)
    }
  }

  if (loading) return <PageSkeleton />

  const friendIds = [...friendProfiles.keys()]

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Friends</h1>
        <p className="text-muted-foreground">Connect and compete with friends</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Search className="h-5 w-5" /> Find Friends</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Search by username or email"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={searching}>
              <UserPlus className="h-4 w-4" />
            </Button>
          </div>
          {message && <p className="text-sm text-muted-foreground">{message}</p>}
          {searchResults.map((profile) => (
            <div key={profile.uid} className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-3">
                {profile.photoURL ? (
                  <img src={profile.photoURL} alt="" className="h-10 w-10 rounded-full" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                    {profile.name[0]}
                  </div>
                )}
                <div>
                  <p className="font-medium">{profile.name}</p>
                  <p className="text-xs text-muted-foreground">@{profile.username}</p>
                </div>
              </div>
              <Button size="sm" onClick={() => handleSendRequest(profile.uid)}>Add</Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {incoming.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Friend Requests ({incoming.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {incoming.map((req) => {
              const sender = incomingProfiles.get(req.senderId)
              return (
                <div key={req.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <p className="font-medium">{sender?.name || 'User'}</p>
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
