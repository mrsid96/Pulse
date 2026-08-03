import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { APP_NAME } from '@/constants'

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-12 px-4">
      <h1 className="text-3xl font-bold">About {APP_NAME}</h1>
      <p className="text-lg text-muted-foreground">
        {APP_NAME} is a modern Progressive Web Application that creates personalized workout plans
        based on your fitness goals — without using any AI or LLM services.
      </p>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">How It Works</h2>
        <p className="text-muted-foreground">
          Our deterministic workout generation engine uses rule-based logic to create personalized
          plans based on your goals, experience level, available equipment, and schedule preferences.
          Every plan includes progressive overload built in, with automatic schedule adjustments when
          workouts are missed.
        </p>
      </div>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Features</h2>
        <ul className="list-inside list-disc space-y-2 text-muted-foreground">
          <li>1,500+ exercises with GIF demonstrations (ExerciseDB)</li>
          <li>Personalized workout plans for 30, 60, 90, or 120 days</li>
          <li>Progressive overload and adaptive scheduling</li>
          <li>Weight and body measurement tracking</li>
          <li>Achievements and streak tracking</li>
          <li>Installable PWA with offline support</li>
        </ul>
      </div>
      <Link to="/"><Button>Back to Home</Button></Link>
    </div>
  )
}

function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-12 px-4">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <p className="text-muted-foreground">Last updated: August 2026</p>
      <div className="space-y-4 text-muted-foreground">
        <p>{APP_NAME} respects your privacy. We collect only the data necessary to provide our fitness planning service.</p>
        <h2 className="text-lg font-semibold text-foreground">Data We Collect</h2>
        <ul className="list-inside list-disc space-y-1">
          <li>Google account information (name, email, profile picture)</li>
          <li>Fitness preferences and workout data</li>
          <li>Progress tracking data (weight, measurements)</li>
        </ul>
        <h2 className="text-lg font-semibold text-foreground">Data Storage</h2>
        <p>All data is stored securely in Firebase Firestore. We do not sell or share your personal data with third parties.</p>
      </div>
      <Link to="/"><Button variant="outline">Back to Home</Button></Link>
    </div>
  )
}

function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-12 px-4">
      <h1 className="text-3xl font-bold">Terms of Service</h1>
      <p className="text-muted-foreground">Last updated: August 2026</p>
      <div className="space-y-4 text-muted-foreground">
        <p>By using {APP_NAME}, you agree to these terms.</p>
        <h2 className="text-lg font-semibold text-foreground">Health Disclaimer</h2>
        <p>{APP_NAME} is not a substitute for professional medical advice. Consult a healthcare provider before starting any exercise program.</p>
        <h2 className="text-lg font-semibold text-foreground">Use of Service</h2>
        <p>You agree to use the service responsibly and at your own risk. We are not liable for any injuries resulting from following workout plans.</p>
      </div>
      <Link to="/"><Button variant="outline">Back to Home</Button></Link>
    </div>
  )
}

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="text-xl text-muted-foreground">Page not found</p>
      <Link to="/"><Button>Go Home</Button></Link>
    </div>
  )
}

export default function StaticPages() {
  const { pathname } = useLocation()

  switch (pathname) {
    case '/about':
      return <AboutPage />
    case '/privacy':
      return <PrivacyPage />
    case '/terms':
      return <TermsPage />
    default:
      return <NotFoundPage />
  }
}
