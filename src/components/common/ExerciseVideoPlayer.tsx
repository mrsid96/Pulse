import { useState } from 'react'
import { ExternalLink, Play, Dumbbell } from 'lucide-react'
import {
  getYouTubeEmbedUrl,
  getYouTubeSearchUrl,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
} from '@/constants/exerciseVideos'

interface ExerciseVideoPlayerProps {
  videoId: string
  title: string
}

export function ExerciseVideoPlayer({ videoId, title }: ExerciseVideoPlayerProps) {
  const [playing, setPlaying] = useState(false)
  const [thumbError, setThumbError] = useState(false)

  if (!playing) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group relative aspect-video w-full overflow-hidden rounded-lg bg-muted cursor-pointer touch-manipulation"
          aria-label={`Play ${title} demonstration`}
        >
          {!thumbError ? (
            <img
              src={getYouTubeThumbnailUrl(videoId)}
              alt=""
              className="h-full w-full object-cover"
              loading="lazy"
              onError={() => setThumbError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <Dumbbell className="h-12 w-12 text-muted-foreground" />
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 transition-colors group-hover:bg-black/50 group-active:bg-black/60">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 shadow-lg transition-transform group-active:scale-95">
              <Play className="ml-1 h-8 w-8 fill-white text-white" />
            </div>
          </div>
        </button>

        <a
          href={getYouTubeSearchUrl(title)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground touch-manipulation"
        >
          <ExternalLink className="h-4 w-4" />
          Watch on YouTube
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
        <iframe
          src={getYouTubeEmbedUrl(videoId, true)}
          title={`${title} demonstration`}
          className="absolute inset-0 h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <a
          href={getYouTubeWatchUrl(videoId)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium touch-manipulation"
        >
          <ExternalLink className="mr-2 h-4 w-4" />
          Open in YouTube
        </a>
        <a
          href={getYouTubeSearchUrl(title)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium text-muted-foreground hover:bg-accent touch-manipulation"
        >
          Find another video
        </a>
      </div>
    </div>
  )
}
