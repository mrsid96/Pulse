import { cn } from '@/utils/cn'
import { toISODate } from '@/utils/format'

interface HeatmapCell {
  date: string
  status: 'completed' | 'missed' | 'rest' | 'future'
}

interface HeatmapProps {
  data: HeatmapCell[]
  weeks?: number
}

const STATUS_COLORS = {
  completed: 'bg-green-500',
  missed: 'bg-muted',
  rest: 'bg-blue-400',
  future: 'bg-transparent border border-border',
}

export function Heatmap({ data, weeks = 12 }: HeatmapProps) {
  const today = toISODate()
  const displayData = data.slice(-weeks * 7)

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        {displayData.map((cell) => (
          <div
            key={cell.date}
            title={`${cell.date}: ${cell.status}`}
            className={cn(
              'h-3 w-3 rounded-sm',
              STATUS_COLORS[cell.status],
              cell.date === today && 'ring-2 ring-primary ring-offset-1',
            )}
          />
        ))}
      </div>
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-sm bg-green-500" /> Completed</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-sm bg-muted" /> Missed</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-sm bg-blue-400" /> Rest</span>
      </div>
    </div>
  )
}
