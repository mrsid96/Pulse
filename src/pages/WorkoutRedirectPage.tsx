import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { getActiveWorkoutPlan, getWorkoutDays } from '@/services/firestore'
import { toISODate } from '@/utils/format'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function WorkoutRedirectPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (authLoading) return

    const uid = user?.uid
    if (!uid) {
      navigate('/login', { replace: true })
      return
    }

    let cancelled = false

    const userId = uid
    async function redirect() {
      try {
        const plan = await getActiveWorkoutPlan(userId)
        if (cancelled) return

        if (!plan?.id) {
          navigate('/planner', { replace: true })
          return
        }

        const days = await getWorkoutDays(plan.id, userId)
        if (cancelled) return

        const today = toISODate()
        const target =
          days.find((d) => d.date === today && d.status !== 'completed') ??
          days.find((d) => d.status === 'scheduled' && d.date >= today)

        navigate(target ? `/workout/${target.id}` : '/planner', { replace: true })
      } catch {
        if (!cancelled) navigate('/planner', { replace: true })
      }
    }

    void redirect()
    return () => { cancelled = true }
  }, [user, authLoading, navigate])

  return <PageSkeleton />
}
