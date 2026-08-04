import { cn } from '@/utils/cn'
import type { LeaderboardEntry } from '@/types/social'

interface LeaderboardTableProps {
  entries: LeaderboardEntry[]
  currentUserId: string
}

export function LeaderboardTable({ entries, currentUserId }: LeaderboardTableProps) {
  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <div
          key={entry.userId}
          className={cn(
            'flex items-center gap-4 rounded-lg border p-3',
            entry.userId === currentUserId && 'border-primary/50 bg-primary/5',
          )}
        >
          <span className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold',
            entry.rank === 1 ? 'bg-yellow-500/20 text-yellow-600' :
            entry.rank === 2 ? 'bg-gray-400/20 text-gray-600' :
            entry.rank === 3 ? 'bg-amber-700/20 text-amber-700' :
            'bg-muted text-muted-foreground',
          )}>
            {entry.rank}
          </span>
          {entry.photoURL ? (
            <img src={entry.photoURL} alt="" className="h-10 w-10 rounded-full" />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
              {entry.name[0]}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">
              {entry.name}
              {entry.userId === currentUserId && <span className="text-muted-foreground"> (You)</span>}
            </p>
            <p className="text-xs text-muted-foreground">{entry.workouts} workouts · {entry.streak} day streak</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-primary">{entry.xp} XP</p>
          </div>
        </div>
      ))}
      {entries.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-8">No entries yet. Add friends to compete!</p>
      )}
    </div>
  )
}
