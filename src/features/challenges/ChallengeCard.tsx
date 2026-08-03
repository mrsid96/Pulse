import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { getChallengeLabel } from '@/services/firestore/challenges'
import type { Challenge } from '@/types/social'
import { formatDate } from '@/utils/format'

interface ChallengeCardProps {
  challenge: Challenge
  currentUserId: string
  onAccept?: (id: string) => void
  onView?: (id: string) => void
}

const STATUS_VARIANT: Record<string, 'default' | 'success' | 'warning'> = {
  pending: 'warning',
  running: 'default',
  completed: 'success',
  expired: 'warning',
  accepted: 'default',
}

export function ChallengeCard({ challenge, currentUserId, onAccept, onView }: ChallengeCardProps) {
  const isChallenged = challenge.challengedId === currentUserId && challenge.status === 'pending'
  const daysLeft = Math.max(0, Math.ceil(
    (new Date(challenge.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  ))

  return (
    <Card className="cursor-pointer" onClick={() => onView?.(challenge.id)}>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">{getChallengeLabel(challenge.type)}</h3>
          <Badge variant={STATUS_VARIANT[challenge.status] || 'default'}>
            {challenge.status}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {formatDate(challenge.startDate)} — {formatDate(challenge.endDate)}
        </p>
        {challenge.status === 'running' && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{daysLeft} days left</span>
              {challenge.winner && <span>Winner: {challenge.winner === currentUserId ? 'You' : 'Opponent'}</span>}
            </div>
            <Progress value={Math.max(0, 100 - (daysLeft / 30) * 100)} />
          </div>
        )}
        {isChallenged && onAccept && (
          <button
            onClick={(e) => { e.stopPropagation(); onAccept(challenge.id) }}
            className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground cursor-pointer"
          >
            Accept Challenge
          </button>
        )}
        <p className="text-xs text-muted-foreground">Reward: 250 XP</p>
      </CardContent>
    </Card>
  )
}
