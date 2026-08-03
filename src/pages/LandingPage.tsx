import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Dumbbell, Target, TrendingUp, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { APP_NAME } from '@/constants'

const features = [
  { icon: Target, title: 'Personalized Plans', description: 'Workout plans tailored to your goals, experience, and equipment' },
  { icon: Dumbbell, title: '1,500+ Exercises', description: 'Exercise library with GIF demonstrations from ExerciseDB' },
  { icon: TrendingUp, title: 'Track Progress', description: 'Monitor weight, measurements, streaks, and achievements' },
  { icon: Zap, title: 'Zero AI Needed', description: 'Deterministic, rule-based planning that just works' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
              P
            </div>
            <span className="text-xl font-bold">{APP_NAME}</span>
          </div>
          <Link to="/login">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Your Fitness Journey,
            <br />
            <span className="text-primary">Personalized</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            {APP_NAME} creates adaptive workout plans based on your goals, experience, and available equipment.
            No AI required — just smart, deterministic fitness planning.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link to="/login">
              <Button size="lg" className="w-full sm:w-auto">
                Start Your Journey
              </Button>
            </Link>
            <Link to="/about">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Learn More
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="border-t border-border bg-card/50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="mb-12 text-center text-3xl font-bold">Why {APP_NAME}?</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-xl border border-border bg-card p-6"
              >
                <feature.icon className="mb-4 h-8 w-8 text-primary" />
                <h3 className="mb-2 font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 sm:flex-row sm:justify-between">
          <p className="text-sm text-muted-foreground">&copy; 2026 {APP_NAME}. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link to="/terms" className="hover:text-foreground">Terms</Link>
            <Link to="/about" className="hover:text-foreground">About</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
