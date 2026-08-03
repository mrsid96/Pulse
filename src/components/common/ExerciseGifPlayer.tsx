import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/utils/cn'

interface ExerciseGifPlayerProps {
  gifUrl: string
  name: string
  className?: string
}

export function ExerciseGifPlayer({ gifUrl, name, className }: ExerciseGifPlayerProps) {
  const [playing, setPlaying] = useState(true)
  const hasMedia = Boolean(gifUrl)

  return (
    <div className={cn('space-y-2', className)}>
      <div className="relative aspect-square max-h-[420px] w-full overflow-hidden rounded-lg bg-muted mx-auto">
        {hasMedia && playing ? (
          <img
            src={gifUrl}
            alt={`${name} demonstration`}
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            {hasMedia ? 'Animation paused' : 'No demonstration image available'}
          </div>
        )}
        {hasMedia && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white cursor-pointer touch-manipulation"
            aria-label={playing ? 'Pause animation' : 'Play animation'}
          >
            {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
          </button>
        )}
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Exercise data from{' '}
        <a
          href="https://wger.de"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          wger
        </a>
      </p>
    </div>
  )
}
