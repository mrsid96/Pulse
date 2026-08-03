import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/utils/cn'
import { useAuth } from '@/features/auth/AuthContext'
import { PersonalInfoStep } from '@/features/onboarding/PersonalInfoStep'
import { LifestyleStep } from '@/features/onboarding/LifestyleStep'
import {
  GOAL_OPTIONS,
  EXPERIENCE_OPTIONS,
  EQUIPMENT_OPTIONS,
  INJURY_OPTIONS,
  WORKOUT_TIME_OPTIONS,
  TIMELINE_OPTIONS,
  DAYS_OF_WEEK,
  DAY_LABELS,
} from '@/constants'
import { generateWorkoutPlan } from '@/services/planner/engine'
import { loadPlannerExercises } from '@/services/exercisedb/planner'
import { saveUserPreferences, saveWorkoutPlan } from '@/services/firestore'
import { saveWorkoutDaysBatched } from '@/services/firestore/batch'
import type { Gender, OnboardingData, DayOfWeek, Equipment, Injury } from '@/types'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

const STEPS = ['Personal', 'Goal', 'Experience', 'Equipment', 'Schedule', 'Lifestyle', 'Review']

const FORM_STEPS: Record<number, string> = {
  0: 'personal-form',
  5: 'lifestyle-form',
}

export default function OnboardingPage() {
  const { user, setPreferences } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const [personal, setPersonal] = useState<{ age: number; gender: Gender; height: number; weight: number; bodyFat?: number }>({ age: 25, gender: 'male', height: 170, weight: 70 })
  const [goal, setGoal] = useState<OnboardingData['goal']>('general_fitness')
  const [experience, setExperience] = useState<OnboardingData['experience']>('beginner')
  const [location, setLocation] = useState<OnboardingData['location']>('home')
  const [equipment, setEquipment] = useState<Equipment[]>(['none'])
  const [workoutDays, setWorkoutDays] = useState<DayOfWeek[]>(['monday', 'wednesday', 'friday'])
  const workoutFrequency = workoutDays.length
  const [maxTime, setMaxTime] = useState(45)
  const [timeline, setTimeline] = useState(60)
  const [injuries, setInjuries] = useState<Injury[]>(['none'])
  const [lifestyle, setLifestyle] = useState({ deskJob: true, dailySteps: 5000, sleepHours: 7, stressLevel: 5 })

  function toggleDay(day: DayOfWeek) {
    setWorkoutDays((prev) => {
      if (prev.includes(day)) {
        if (prev.length <= 2) return prev
        return prev.filter((d) => d !== day)
      }
      if (prev.length >= 7) return prev
      return [...prev, day]
    })
  }

  function toggleEquipment(eq: Equipment) {
    setEquipment((prev) => {
      if (eq === 'none') return ['none']
      const filtered = prev.filter((e) => e !== 'none')
      return filtered.includes(eq) ? filtered.filter((e) => e !== eq) : [...filtered, eq]
    })
  }

  function toggleInjury(injury: Injury) {
    setInjuries((prev) => {
      if (injury === 'none') return ['none']
      const filtered = prev.filter((i) => i !== 'none')
      return filtered.includes(injury) ? filtered.filter((i) => i !== injury) : [...filtered, injury]
    })
  }

  async function handleSubmit() {
    if (!user?.uid) return
    setSubmitting(true)
    setSubmitError(null)

    const data: OnboardingData = {
      ...personal,
      goal,
      experience,
      location,
      equipment,
      workoutDays,
      workoutFrequency,
      maxWorkoutTime: maxTime,
      goalTimeline: timeline,
      injuries,
      ...lifestyle,
    }

    const prefs = {
      ...data,
      theme: 'system' as const,
      unitSystem: 'metric' as const,
      onboardingCompleted: true,
    }

    try {
      const library = await loadPlannerExercises(data)
      if (library.length === 0) {
        throw new Error('No exercises found for your equipment. Try adding more equipment options.')
      }

      const { plan, days } = generateWorkoutPlan(user.uid, data, library)

      await saveUserPreferences(user.uid, prefs)
      await saveWorkoutPlan(plan)
      await saveWorkoutDaysBatched(days)
      setPreferences(prefs)
      navigate('/dashboard')
    } catch (err) {
      console.error(err)
      setSubmitError(err instanceof Error ? err.message : 'Failed to generate your plan. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function nextStep() {
    if (step < STEPS.length - 1) setStep(step + 1)
    else handleSubmit()
  }

  function prevStep() {
    if (step > 0) setStep(step - 1)
  }

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="relative mx-auto max-w-2xl px-4 py-8">
      {submitting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background/80 backdrop-blur-sm">
          <LoadingSpinner size="lg" />
          <p className="text-sm font-medium">Generating your personalized plan...</p>
          <p className="text-xs text-muted-foreground">This may take a moment</p>
        </div>
      )}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Let's set up your plan</h1>
        <p className="text-muted-foreground">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
        <Progress value={progress} className="mt-4" />
        {submitError && (
          <p className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {submitError}
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>{STEPS[step]}</CardTitle>
              <CardDescription>
                {step === 0 && 'Tell us about yourself'}
                {step === 1 && 'What is your primary fitness goal?'}
                {step === 2 && 'How experienced are you?'}
                {step === 3 && 'What equipment do you have access to?'}
                {step === 4 && 'Pick your workout days and session length'}
                {step === 5 && 'Tell us about your lifestyle'}
                {step === 6 && 'Review your plan settings'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {step === 0 && (
                <PersonalInfoStep
                  defaultValues={personal}
                  onSubmit={(d) => { setPersonal(d); nextStep() }}
                />
              )}

              {step === 1 && (
                <div className="grid gap-3">
                  {GOAL_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setGoal(opt.value)}
                      className={cn(
                        'rounded-lg border p-4 text-left transition-colors cursor-pointer',
                        goal === opt.value ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent',
                      )}
                    >
                      <p className="font-medium">{opt.label}</p>
                      <p className="text-sm text-muted-foreground">{opt.description}</p>
                    </button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid gap-3">
                    {EXPERIENCE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setExperience(opt.value)}
                        className={cn(
                          'rounded-lg border p-4 text-left transition-colors cursor-pointer',
                          experience === opt.value ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent',
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="text-sm font-medium">Workout Location</label>
                    <div className="mt-2 flex gap-2">
                      {(['home', 'gym', 'both'] as const).map((loc) => (
                        <button
                          key={loc}
                          onClick={() => setLocation(loc)}
                          className={cn(
                            'flex-1 rounded-lg border p-3 text-sm capitalize transition-colors cursor-pointer',
                            location === loc ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent',
                          )}
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {EQUIPMENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => toggleEquipment(opt.value)}
                      className={cn(
                        'rounded-lg border p-3 text-sm transition-colors cursor-pointer',
                        equipment.includes(opt.value) ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium">Injuries (select all that apply)</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {INJURY_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => toggleInjury(opt.value)}
                          className={cn(
                            'rounded-full border px-3 py-1 text-xs transition-colors cursor-pointer',
                            injuries.includes(opt.value) ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent',
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Preferred Workout Days</label>
                      <span className="text-sm font-semibold text-primary">
                        {workoutFrequency} days/week
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Select 2–7 days. Frequency is set automatically from your selection.
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {DAYS_OF_WEEK.map((day) => (
                        <button
                          key={day}
                          onClick={() => toggleDay(day)}
                          className={cn(
                            'rounded-lg border px-3 py-2 text-sm transition-colors cursor-pointer',
                            workoutDays.includes(day) ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent',
                          )}
                        >
                          {DAY_LABELS[day].slice(0, 3)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Max Workout Time</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {WORKOUT_TIME_OPTIONS.map((time) => (
                        <button
                          key={time}
                          onClick={() => setMaxTime(time)}
                          className={cn(
                            'rounded-lg border px-4 py-2 text-sm transition-colors cursor-pointer',
                            maxTime === time ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent',
                          )}
                        >
                          {time} min
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Goal Timeline</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {TIMELINE_OPTIONS.map((t) => (
                        <button
                          key={t}
                          onClick={() => setTimeline(t)}
                          className={cn(
                            'rounded-lg border px-4 py-2 text-sm transition-colors cursor-pointer',
                            timeline === t ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent',
                          )}
                        >
                          {t} days
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <LifestyleStep
                  defaultValues={lifestyle}
                  onSubmit={(d) => { setLifestyle(d); nextStep() }}
                />
              )}

              {step === 6 && (
                <div className="space-y-3 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <span className="text-muted-foreground">Goal</span>
                    <span className="font-medium capitalize">{goal.replace(/_/g, ' ')}</span>
                    <span className="text-muted-foreground">Experience</span>
                    <span className="font-medium capitalize">{experience.replace(/_/g, ' ')}</span>
                    <span className="text-muted-foreground">Frequency</span>
                    <span className="font-medium">{workoutFrequency} days/week ({workoutDays.map((d) => DAY_LABELS[d].slice(0, 3)).join(', ')})</span>
                    <span className="text-muted-foreground">Duration</span>
                    <span className="font-medium">{maxTime} minutes</span>
                    <span className="text-muted-foreground">Timeline</span>
                    <span className="font-medium">{timeline} days</span>
                    <span className="text-muted-foreground">Equipment</span>
                    <span className="font-medium">{equipment.join(', ')}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex gap-3">
        {step > 0 && (
          <Button variant="outline" size="lg" onClick={prevStep} className="h-11 min-h-11 flex-1">
            Back
          </Button>
        )}
        <Button
          type={FORM_STEPS[step] ? 'submit' : 'button'}
          form={FORM_STEPS[step]}
          onClick={FORM_STEPS[step] ? undefined : nextStep}
          disabled={submitting}
          size="lg"
          className="h-11 min-h-11 flex-1"
        >
          {submitting ? (
            <LoadingSpinner size="sm" />
          ) : step === STEPS.length - 1 ? (
            'Generate Plan'
          ) : (
            'Continue'
          )}
        </Button>
      </div>
    </div>
  )
}
