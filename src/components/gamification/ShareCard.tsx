import { useState } from 'react'
import { Share2, Link2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createSharedSummary } from '@/services/firestore/shares'
import type { MonthlySummary } from '@/types/gamification'

interface ShareCardProps {
  summary: MonthlySummary
  userName: string
  userId: string
  photoURL: string | null
  level: number
}

export function ShareCard({ summary, userName, userId, photoURL, level }: ShareCardProps) {
  const [shareUrl, setShareUrl] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [creating, setCreating] = useState(false)

  async function handleCreateLink() {
    setCreating(true)
    try {
      const shareId = await createSharedSummary({
        userId,
        userName,
        photoURL,
        level,
        summary,
      })
      const url = `${window.location.origin}/share/${shareId}`
      setShareUrl(url)
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error(err)
      alert('Failed to create share link')
    } finally {
      setCreating(false)
    }
  }

  async function handleCopy() {
    if (!shareUrl) return
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleNativeShare() {
    const url = shareUrl || `${window.location.origin}/profile/monthly-summary`
    const text = `${userName}'s ${summary.month} Fitness Summary — ${summary.workoutCount} workouts, Level ${level}`
    if (navigator.share) {
      await navigator.share({ title: 'Pulse Monthly Summary', text, url })
    } else if (shareUrl) {
      await handleCopy()
    } else {
      await handleCreateLink()
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-background border p-6 space-y-4">
        <div className="flex flex-col items-center text-center gap-3">
          {photoURL ? (
            <img src={photoURL} alt={userName} className="h-16 w-16 rounded-full border-2 border-primary/30" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
              {userName[0]}
            </div>
          )}
          <div>
            <p className="text-sm text-muted-foreground">{summary.month}</p>
            <h2 className="text-2xl font-bold">{userName}'s Summary</h2>
          </div>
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

      <div className="flex gap-2">
        <Button onClick={handleCreateLink} disabled={creating} className="flex-1">
          <Link2 className="h-4 w-4 mr-2" />
          {shareUrl ? 'Link Created' : creating ? 'Creating...' : 'Get Shareable Link'}
        </Button>
        {shareUrl && (
          <Button variant="outline" onClick={handleCopy}>
            {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
          </Button>
        )}
        <Button variant="outline" onClick={handleNativeShare}>
          <Share2 className="h-4 w-4" />
        </Button>
      </div>
      {shareUrl && (
        <p className="text-xs text-muted-foreground break-all text-center">{shareUrl}</p>
      )}
    </div>
  )
}
