import { useRef } from 'react'
import { Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { MonthlySummary } from '@/types/gamification'

interface ShareCardProps {
  summary: MonthlySummary
  userName: string
  level: number
}

export function ShareCard({ summary, userName, level }: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  async function handleShare() {
    const text = `${userName}'s ${summary.month} Fitness Summary\n` +
      `${summary.workoutCount} Workouts | ${summary.hours}h | ${summary.xp} XP\n` +
      `${summary.longestStreak} Day Streak | Level ${level}\n` +
      `${summary.consistency}% Consistency`

    if (navigator.share) {
      await navigator.share({ title: 'Pulse Monthly Summary', text })
    } else {
      await navigator.clipboard.writeText(text)
      alert('Summary copied to clipboard!')
    }
  }

  return (
    <div className="space-y-4">
      <div
        ref={cardRef}
        className="rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-background border p-6 space-y-4"
      >
        <div className="text-center">
          <p className="text-sm text-muted-foreground">{summary.month}</p>
          <h2 className="text-2xl font-bold">{userName}'s Summary</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 text-center">
          <div><p className="text-2xl font-bold">{summary.workoutCount}</p><p className="text-xs text-muted-foreground">Workouts</p></div>
          <div><p className="text-2xl font-bold">{summary.hours}h</p><p className="text-xs text-muted-foreground">Hours</p></div>
          <div><p className="text-2xl font-bold">{summary.xp}</p><p className="text-xs text-muted-foreground">XP Earned</p></div>
          <div><p className="text-2xl font-bold">{summary.longestStreak}</p><p className="text-xs text-muted-foreground">Best Streak</p></div>
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold">Level {level}</p>
          <p className="text-sm text-muted-foreground">{summary.consistency}% Consistency</p>
        </div>
      </div>
      <Button onClick={handleShare} className="w-full">
        <Share2 className="h-4 w-4 mr-2" /> Share Summary
      </Button>
    </div>
  )
}
