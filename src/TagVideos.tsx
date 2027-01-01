import { ExternalLink, Play } from "lucide-react"
import { useState, useSyncExternalStore } from "react"
import type { TagVideo, VideoKind } from "./api/tags"

const KIND_LABELS: Record<VideoKind, string> = {
  teaching: "Teaching video",
  multitrack: "Multitrack",
  performance: "Performance",
}

const FRAME = "w-full aspect-video min-h-[200px] border-0 rounded-md bg-black"

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback)
  window.addEventListener("offline", callback)
  return () => {
    window.removeEventListener("online", callback)
    window.removeEventListener("offline", callback)
  }
}

interface Props {
  videos: TagVideo[]
  playing: TagVideo | null
  // Shows an empty frame in place of the playing video
  stopped: boolean
  onChoose: (video: TagVideo) => void
}

/** A tag's YouTube videos. Mounting this is what first contacts YouTube, for the thumbnails. */
export default function TagVideos({ videos, playing, stopped, onChoose }: Props) {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine)

  return (
    <div className="flex flex-col gap-2">
      {playing && stopped && <div className={FRAME} />}
      {playing && !stopped && (
        <iframe
          key={playing.code}
          src={`https://www.youtube-nocookie.com/embed/${playing.code}?autoplay=1&playsinline=1&rel=0`}
          title={describe(playing)}
          className={FRAME}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          // YouTube refuses to play without knowing where it's embedded
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
      <div>
        {!online && (
          <p className="m-0 pb-1 text-sm text-[var(--text-muted)]">Videos need a connection.</p>
        )}
        <ul className="list-none m-0 p-0">
          {videos.map((video) => (
            <li key={video.code} className="flex items-center gap-1">
              <button
                type="button"
                className={`flex-1 min-w-0 min-h-11 p-1 flex items-center gap-3 text-left font-normal ${
                  video === playing ? "bg-[var(--accent)]/10" : ""
                } [&:not(:focus-visible)]:outline-none focus-visible:-outline-offset-4`}
                aria-current={video === playing || undefined}
                onClick={() => onChoose(video)}
              >
                <Thumbnail key={String(online)} code={online ? video.code : null} />
                <span className="min-w-0 text-sm leading-[1.35]">
                  <span className="block font-semibold">{KIND_LABELS[video.kind]}</span>
                  {video.by && (
                    <span className="block truncate text-[var(--text-muted)]">{video.by}</span>
                  )}
                </span>
              </button>
              <a
                href={`https://www.youtube.com/watch?v=${video.code}`}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 size-11 flex items-center justify-center text-[var(--text-muted)]"
                aria-label={`Open on YouTube: ${describe(video)}`}
                title="Open on YouTube"
              >
                <ExternalLink size={18} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function describe({ kind, by }: TagVideo): string {
  return by ? `${KIND_LABELS[kind]}, ${by}` : KIND_LABELS[kind]
}

function Thumbnail({ code }: { code: string | null }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className="shrink-0 w-20 aspect-video flex items-center justify-center overflow-hidden rounded bg-[var(--bg)] text-[var(--text-muted)]">
      {code && !failed ? (
        <img
          src={`https://i.ytimg.com/vi/${code}/mqdefault.jpg`}
          alt=""
          loading="lazy"
          className="size-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <Play size={18} />
      )}
    </span>
  )
}
