import { Headphones, Loader2, Pause, Play, Video } from "lucide-react"
import { type RefObject, useEffect, useRef } from "react"
import FloatingPill from "./FloatingPill"
import { publishHeight } from "./publishHeight"
import type { PlaybackState } from "./trackPlayback"
import type { Track } from "./tracks"

// Distance to the bottom of the screen, without the safe area
const MARGIN_PX = 16
const RING_RADIUS = 18

// Hides the focus ring that the base styles also show after a tap
const QUIET_FOCUS = "[&:not(:focus-visible)]:outline-none"

interface Props {
  openRef: RefObject<HTMLButtonElement | null>
  // The track that plays, or undefined if the tag has none that can be played
  current: Track | undefined
  state: PlaybackState
  onlyVideos: boolean
  hidden: boolean
  faded: boolean
  onOpen: () => void
  onTogglePlay: () => void
}

/**
 * The closed player: opens it, and plays and pauses. Publishes the height it takes up at the bottom
 * as --player-pill-height on the root element, without the safe area.
 */
export default function TagPlayerPill({
  openRef,
  current,
  state,
  onlyVideos,
  hidden,
  faded,
  onOpen,
  onTogglePlay,
}: Props) {
  const pillRef = useRef<HTMLDivElement>(null)
  const label = onlyVideos ? "Videos" : "Learning tracks"
  const Icon = onlyVideos ? Video : Headphones

  useEffect(() => {
    if (pillRef.current) {
      return publishHeight(pillRef.current, "--player-pill-height", MARGIN_PX)
    }
  }, [])

  return (
    <FloatingPill
      ref={pillRef}
      data-opens-tag-player
      faded={faded}
      hidden={hidden}
      className="left-[calc(0.875rem+env(safe-area-inset-left))] bottom-[calc(1rem+env(safe-area-inset-bottom))]"
    >
      <button
        ref={openRef}
        type="button"
        className={`h-full w-13 p-0 flex items-center justify-center ${
          current ? "pl-1 rounded-l-full rounded-r-none border-0" : "rounded-full"
        } ${QUIET_FOCUS}`}
        onClick={onOpen}
        aria-label={label}
        title={label}
      >
        <Icon size={24} />
      </button>
      {current && (
        <button
          type="button"
          className={`relative h-full w-13 pl-0 pr-1 py-0 flex items-center justify-center rounded-l-none rounded-r-full border-0 border-l border-l-[var(--accent)]/35 ${QUIET_FOCUS}`}
          onClick={onTogglePlay}
          aria-label={playLabel(state, current)}
        >
          <PlayIcon state={state} />
        </button>
      )}
    </FloatingPill>
  )
}

/** Whether the first track is still loading, which the play button then cancels. */
export function isLoadingFirst(state: PlaybackState): boolean {
  return !state.ready && state.loading !== null
}

/** Accessible name of a play button. */
export function playLabel(state: PlaybackState, current: Track): string {
  if (isLoadingFirst(state)) return `Loading ${current.label}, cancel`
  return `${state.isPlaying ? "Pause" : "Play"} ${current.label}`
}

function PlayIcon({ state }: { state: PlaybackState }) {
  if (isLoadingFirst(state)) return <Loader2 size={22} className="animate-spin" />
  const progress = state.duration ? state.time / state.duration : 0
  return (
    <span className="relative size-10 flex items-center justify-center">
      {state.ready && (
        <svg
          viewBox="0 0 40 40"
          className="absolute inset-0 -rotate-90"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          aria-hidden="true"
        >
          <circle cx="20" cy="20" r={RING_RADIUS} opacity={0.25} />
          <circle
            cx="20"
            cy="20"
            r={RING_RADIUS}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - progress}
          />
        </svg>
      )}
      {state.isPlaying ? (
        <Pause size={20} fill="currentColor" />
      ) : (
        <Play size={20} fill="currentColor" className="translate-x-px" />
      )}
    </span>
  )
}
