import { Link } from 'react-router-dom'
import { Flame, Swords, UserMinus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LevelBadge } from '@/components/gamification/LevelBadge'
import type { UserProfile } from '@/types'
import type { UserStats } from '@/types/gamification'

interface FriendCardProps {
  profile: UserProfile
  stats: UserStats
  onRemove?: (userId: string) => void
  onChallenge?: (userId: string) => void
}

export function FriendCard({ profile, stats, onRemove, onChallenge }: FriendCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <Link to={`/friends/${profile.uid}`} className="flex items-center gap-3 flex-1 min-w-0">
          {profile.photoURL ? (
            <img src={profile.photoURL} alt="" className="h-12 w-12 rounded-full shrink-0" />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
              {profile.name[0]}
            </div>
          )}
          <div className="min-w-0">
            <p className="font-medium truncate">{profile.name}</p>
            <p className="text-xs text-muted-foreground">@{profile.username}</p>
            <div className="mt-1 flex items-center gap-2">
              <LevelBadge level={stats.level} size="sm" />
              <span className="flex items-center gap-1 text-xs text-orange-500">
                <Flame className="h-3 w-3" /> {stats.currentStreak}
              </span>
            </div>
          </div>
        </Link>
        <div className="flex gap-1 shrink-0">
          {onChallenge && (
            <Button variant="ghost" size="sm" onClick={() => onChallenge(profile.uid)} title="Challenge">
              <Swords className="h-4 w-4" />
            </Button>
          )}
          {onRemove && (
            <Button variant="ghost" size="sm" onClick={() => onRemove(profile.uid)} title="Remove">
              <UserMinus className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
