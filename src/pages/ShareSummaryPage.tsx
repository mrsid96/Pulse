import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSharedSummary } from '@/services/firestore/shares'
import type { SharedSummary } from '@/services/firestore/shares'
import { FullPageLoader } from '@/components/common/LoadingSpinner'
import { APP_NAME } from '@/constants'

function setMetaTag(property: string, content: string) {
  let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('property', property)
    document.head.appendChild(el)
  }
  el.content = content
}

export default function ShareSummaryPage() {
  const { shareId } = useParams<{ shareId: string }>()
  const [data, setData] = useState<SharedSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!shareId) return
    getSharedSummary(shareId).then((s) => {
      setData(s)
      setLoading(false)
    })
  }, [shareId])

  useEffect(() => {
    if (!data) return
    const title = `${data.userName}'s ${data.summary.month} Fitness Summary`
    const description = `${data.summary.workoutCount} workouts · ${data.summary.hours}h · Level ${data.level} · ${data.summary.consistency}% consistency`
    document.title = `${title} | ${APP_NAME}`
    setMetaTag('og:title', title)
    setMetaTag('og:description', description)
    setMetaTag('og:type', 'website')
    setMetaTag('og:url', window.location.href)
    if (data.photoURL) setMetaTag('og:image', data.photoURL)
    setMetaTag('twitter:card', 'summary_large_image')
    setMetaTag('twitter:title', title)
    setMetaTag('twitter:description', description)
  }, [data])

  if (loading) return <FullPageLoader />
  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <div>
          <h1 className="text-2xl font-bold">Summary not found</h1>
          <p className="text-muted-foreground mt-2">This share link may have expired or been removed.</p>
          <Link to="/" className="text-primary mt-4 inline-block hover:underline">Go to Pulse</Link>
        </div>
      </div>
    )
  }

  const { summary, userName, photoURL, level } = data

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-background border p-6 space-y-5 shadow-lg">
        <div className="flex flex-col items-center text-center gap-3">
          {photoURL ? (
            <img src={photoURL} alt={userName} className="h-20 w-20 rounded-full border-2 border-primary/30" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
              {userName[0]}
            </div>
          )}
          <div>
            <p className="text-sm text-muted-foreground">{summary.month}</p>
            <h1 className="text-2xl font-bold">{userName}'s Summary</h1>
            <p className="text-primary font-semibold">Level {level}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 text-center">
          <div><p className="text-2xl font-bold">{summary.workoutCount}</p><p className="text-xs text-muted-foreground">Workouts</p></div>
          <div><p className="text-2xl font-bold">{summary.hours}h</p><p className="text-xs text-muted-foreground">Hours</p></div>
          <div><p className="text-2xl font-bold">{summary.xp}</p><p className="text-xs text-muted-foreground">XP</p></div>
          <div><p className="text-2xl font-bold">{summary.longestStreak}</p><p className="text-xs text-muted-foreground">Best Streak</p></div>
        </div>
        <p className="text-center text-sm text-muted-foreground">{summary.consistency}% Consistency</p>
        <Link to="/login" className="block text-center text-sm text-primary hover:underline">
          Join {APP_NAME} to track your fitness
        </Link>
      </div>
    </div>
  )
}
