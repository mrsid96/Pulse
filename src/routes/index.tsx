import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { FullPageLoader } from '@/components/common/LoadingSpinner'
import { useAuth } from '@/features/auth/AuthContext'
import type { ReactNode } from 'react'

const LandingPage = lazy(() => import('@/pages/LandingPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const OnboardingPage = lazy(() => import('@/pages/OnboardingPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const PlannerPage = lazy(() => import('@/pages/PlannerPage'))
const WorkoutRedirectPage = lazy(() => import('@/pages/WorkoutRedirectPage'))
const WorkoutPlayerPage = lazy(() => import('@/pages/WorkoutPlayerPage'))
const ProgressPage = lazy(() => import('@/pages/ProgressPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const CalendarPage = lazy(() => import('@/pages/CalendarPage'))
const AchievementsPage = lazy(() => import('@/pages/AchievementsPage'))
const LibraryPage = lazy(() => import('@/pages/LibraryPage'))
const ExerciseDetailPage = lazy(() => import('@/pages/ExerciseDetailPage'))
const FavoritesPage = lazy(() => import('@/pages/FavoritesPage'))
const FriendsPage = lazy(() => import('@/pages/FriendsPage'))
const FriendProfilePage = lazy(() => import('@/pages/FriendProfilePage'))
const LeaderboardPage = lazy(() => import('@/pages/LeaderboardPage'))
const ChallengesPage = lazy(() => import('@/pages/ChallengesPage'))
const ChallengeDetailPage = lazy(() => import('@/pages/ChallengeDetailPage'))
const MissionsPage = lazy(() => import('@/pages/MissionsPage'))
const MonthlySummaryPage = lazy(() => import('@/pages/MonthlySummaryPage'))
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'))
const ShareSummaryPage = lazy(() => import('@/pages/ShareSummaryPage'))
const StaticPages = lazy(() => import('@/pages/StaticPages'))

function LazyPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<FullPageLoader />}>{children}</Suspense>
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <FullPageLoader />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function OnboardingGuard({ children }: { children: ReactNode }) {
  const { preferences, loading } = useAuth()
  if (loading) return <FullPageLoader />
  if (!preferences?.onboardingCompleted) {
    return <Navigate to="/onboarding" replace />
  }
  return <>{children}</>
}

function OnboardingRoute({ children }: { children: ReactNode }) {
  const { user, preferences, loading } = useAuth()
  if (loading) return <FullPageLoader />
  if (!user) return <Navigate to="/login" replace />
  if (preferences?.onboardingCompleted) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LazyPage><LandingPage /></LazyPage>,
  },
  {
    path: '/login',
    element: <LazyPage><LoginPage /></LazyPage>,
  },
  {
    path: '/share/:shareId',
    element: <LazyPage><ShareSummaryPage /></LazyPage>,
  },
  {
    path: '/onboarding',
    element: (
      <ProtectedRoute>
        <OnboardingRoute>
          <LazyPage><OnboardingPage /></LazyPage>
        </OnboardingRoute>
      </ProtectedRoute>
    ),
  },
  {
    path: '/about',
    element: <LazyPage><StaticPages /></LazyPage>,
  },
  {
    path: '/privacy',
    element: <LazyPage><StaticPages /></LazyPage>,
  },
  {
    path: '/terms',
    element: <LazyPage><StaticPages /></LazyPage>,
  },
  {
    element: (
      <ProtectedRoute>
        <OnboardingGuard>
          <AppLayout />
        </OnboardingGuard>
      </ProtectedRoute>
    ),
    children: [
      { path: '/dashboard', element: <LazyPage><DashboardPage /></LazyPage> },
      { path: '/friends', element: <LazyPage><FriendsPage /></LazyPage> },
      { path: '/friends/:id', element: <LazyPage><FriendProfilePage /></LazyPage> },
      { path: '/challenges', element: <LazyPage><ChallengesPage /></LazyPage> },
      { path: '/challenges/:id', element: <LazyPage><ChallengeDetailPage /></LazyPage> },
      { path: '/leaderboard', element: <LazyPage><LeaderboardPage /></LazyPage> },
      { path: '/missions', element: <LazyPage><MissionsPage /></LazyPage> },
      { path: '/notifications', element: <LazyPage><NotificationsPage /></LazyPage> },
      { path: '/planner', element: <LazyPage><PlannerPage /></LazyPage> },
      { path: '/workout/:id', element: <LazyPage><WorkoutPlayerPage /></LazyPage> },
      { path: '/workout', element: <LazyPage><WorkoutRedirectPage /></LazyPage> },
      { path: '/progress', element: <LazyPage><ProgressPage /></LazyPage> },
      { path: '/statistics', element: <Navigate to="/progress" replace /> },
      { path: '/profile', element: <LazyPage><ProfilePage /></LazyPage> },
      { path: '/profile/settings', element: <LazyPage><SettingsPage /></LazyPage> },
      { path: '/profile/favorites', element: <LazyPage><FavoritesPage /></LazyPage> },
      { path: '/profile/calendar', element: <LazyPage><CalendarPage /></LazyPage> },
      { path: '/profile/monthly-summary', element: <LazyPage><MonthlySummaryPage /></LazyPage> },
      { path: '/achievements', element: <LazyPage><AchievementsPage /></LazyPage> },
      { path: '/library', element: <LazyPage><LibraryPage /></LazyPage> },
      { path: '/library/:exerciseId', element: <LazyPage><ExerciseDetailPage /></LazyPage> },
      { path: '/settings', element: <Navigate to="/profile/settings" replace /> },
      { path: '/favorites', element: <Navigate to="/profile/favorites" replace /> },
      { path: '/calendar', element: <Navigate to="/profile/calendar" replace /> },
      { path: '/monthly-summary', element: <Navigate to="/profile/monthly-summary" replace /> },
      { path: '/heatmap', element: <Navigate to="/profile" replace /> },
      { path: '/records', element: <Navigate to="/profile" replace /> },
    ],
  },
  {
    path: '*',
    element: <LazyPage><StaticPages /></LazyPage>,
  },
])
