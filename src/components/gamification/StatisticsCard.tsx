import { Card, CardContent } from '@/components/ui/card'
import type { LucideIcon } from 'lucide-react'

interface StatisticsCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  color?: string
}

export function StatisticsCard({ icon: Icon, label, value, color = 'text-primary' }: StatisticsCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <Icon className={`h-8 w-8 ${color}`} />
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}
