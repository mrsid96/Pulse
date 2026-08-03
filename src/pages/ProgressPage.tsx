import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { getWeightHistory, addWeightEntry, getMeasurements, addMeasurement } from '@/services/firestore'
import { onWeightUpdated } from '@/services/gamification/events'
import { formatDate, toISODate } from '@/utils/format'
import type { WeightEntry, MeasurementEntry } from '@/types'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function ProgressPage() {
  const { user } = useAuth()
  const [weights, setWeights] = useState<WeightEntry[]>([])
  const [measurements, setMeasurements] = useState<MeasurementEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [newWeight, setNewWeight] = useState('')
  const [newMeasurement, setNewMeasurement] = useState({ waist: '', chest: '', hip: '', arms: '', thighs: '' })

  useEffect(() => {
    if (!user) return
    async function load() {
      setWeights(await getWeightHistory(user!.uid))
      setMeasurements(await getMeasurements(user!.uid))
      setLoading(false)
    }
    load()
  }, [user])

  async function handleAddWeight() {
    if (!user || !newWeight) return
    const entry: WeightEntry = {
      id: `weight_${Date.now()}`,
      userId: user.uid,
      weight: parseFloat(newWeight),
      date: toISODate(),
    }
    await addWeightEntry(entry)
    await onWeightUpdated(user.uid)
    setWeights([entry, ...weights])
    setNewWeight('')
  }

  async function handleAddMeasurement() {
    if (!user) return
    const entry: MeasurementEntry = {
      id: `measure_${Date.now()}`,
      userId: user.uid,
      date: toISODate(),
      waist: newMeasurement.waist ? parseFloat(newMeasurement.waist) : undefined,
      chest: newMeasurement.chest ? parseFloat(newMeasurement.chest) : undefined,
      hip: newMeasurement.hip ? parseFloat(newMeasurement.hip) : undefined,
      arms: newMeasurement.arms ? parseFloat(newMeasurement.arms) : undefined,
      thighs: newMeasurement.thighs ? parseFloat(newMeasurement.thighs) : undefined,
    }
    await addMeasurement(entry)
    setMeasurements([entry, ...measurements])
    setNewMeasurement({ waist: '', chest: '', hip: '', arms: '', thighs: '' })
  }

  if (loading) return <PageSkeleton />

  const chartData = [...weights].reverse().map((w) => ({
    date: formatDate(w.date, 'MMM d'),
    weight: w.weight,
  }))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Progress Tracking</h1>

      <Card>
        <CardHeader>
          <CardTitle>Weight</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="Weight (kg)"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
            />
            <Button onClick={handleAddWeight}>Log</Button>
          </div>
          {chartData.length > 0 && (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis domain={['dataMin - 2', 'dataMax + 2']} className="text-xs" />
                <Tooltip />
                <Line type="monotone" dataKey="weight" stroke="hsl(var(--color-primary))" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Body Measurements</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {(['waist', 'chest', 'hip', 'arms', 'thighs'] as const).map((field) => (
              <div key={field}>
                <label className="text-xs font-medium capitalize">{field} (cm)</label>
                <Input
                  type="number"
                  value={newMeasurement[field]}
                  onChange={(e) => setNewMeasurement({ ...newMeasurement, [field]: e.target.value })}
                />
              </div>
            ))}
          </div>
          <Button onClick={handleAddMeasurement}>Save Measurements</Button>

          {measurements.length > 0 && (
            <div className="mt-4 space-y-2">
              {measurements.slice(0, 5).map((m) => (
                <div key={m.id} className="flex justify-between rounded-lg border border-border p-3 text-sm">
                  <span className="text-muted-foreground">{formatDate(m.date)}</span>
                  <div className="flex gap-4">
                    {m.waist && <span>W: {m.waist}</span>}
                    {m.chest && <span>C: {m.chest}</span>}
                    {m.hip && <span>H: {m.hip}</span>}
                    {m.arms && <span>A: {m.arms}</span>}
                    {m.thighs && <span>T: {m.thighs}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
