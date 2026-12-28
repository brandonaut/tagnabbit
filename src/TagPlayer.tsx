import { ChevronUp, Download, Loader2, Pause, Play, RotateCcw, RotateCw } from "lucide-react"
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import type { Tag, TagVideo } from "./api/tags"
import { formatBalance } from "./formatBalance"
import { formatTime } from "./formatTime"
import { publishHeight, publishWidth } from "./publishHeight"
import TagVideos from "./TagVideos"
import { TrackPlayback } from "./trackPlayback"
import { getTracks, type Track } from "./tracks"
import { useWakeLock } from "./useWakeLock"

const SKIP_SECONDS = 5
// How close to the middle the balance slider snaps to it
const SNAP_DISTANCE = 0.1

// Hides the focus ring that the base styles also show after a tap
const QUIET_FOCUS = "[&:not(:focus-visible)]:outline-none"
const BAR_BUTTON = `relative shrink-0 size-11 p-0 flex items-center justify-center disabled:opacity-40 ${QUIET_FOCUS}`

function optionButton(selected: boolean): string {
  const colors = selected
    ? "bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]"
    : "border-[var(--border)]"
  return `min-h-11 min-w-0 px-1 py-0 flex items-center justify-center gap-1 rounded-[10px] text-sm font-semibold whitespace-nowrap tabular-nums ${colors} ${QUIET_FOCUS}`
}

type Tab = "tracks" | "videos"

interface Props {
  tag: Tag
  open: boolean
  onOpenChange: (open: boolean) => void
  // Slides the bar out of view
  hidden: boolean
}

/**
 * The bar at the bottom of a tag page, for tags that have something to play. In landscape it's a
 * card in the corner, with the same layout inside. Publishes its size on the root element.
 */
export default function TagPlayer({ tag, ...props }: Props) {
  const tracks = useMemo(() => getTracks(tag), [tag])
  const videos = tag.videos ?? []
  if (tracks.playable.length + tracks.unplayable.length + videos.length === 0) return null
  return <Player {...tracks} videos={videos} {...props} />
}

interface PlayerProps extends Omit<Props, "tag"> {
  playable: Track[]
  unplayable: Track[]
  videos: TagVideo[]
}

function Player({ playable, unplayable, videos, open, onOpenChange, hidden }: PlayerProps) {
  const [playback] = useState(() => new TrackPlayback(playable))
  const state = useSyncExternalStore(playback.subscribe, playback.getState)
  const [chosenTab, setTab] = useState<Tab>("tracks")
  const [video, setVideo] = useState<TagVideo | null>(null)
  const barRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  const hasTracks = playable.length + unplayable.length > 0
  const hasTabs = hasTracks && videos.length > 0
  const tab: Tab = !hasTracks ? "videos" : hasTabs ? chosenTab : "tracks"
  const current = playable.find((t) => t.field === state.current)
  const failed = playable.find((t) => t.field === state.error?.field)
  const title = current?.label ?? (hasTracks ? "Learning tracks" : "Videos")

  useWakeLock(state.isPlaying)

  useEffect(() => () => playback.dispose(), [playback])

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    const stopHeight = publishHeight(bar, "--track-player-height")
    const stopWidth = publishWidth(bar, "--track-player-width")
    return () => {
      stopHeight()
      stopWidth()
    }
  }, [])

  // Every way of closing the player stops the video, and the next opening starts afresh
  useEffect(() => {
    if (open) return
    setVideo(null)
    setTab("tracks")
  }, [open])

  // A track can also be started from outside, like with a headset button
  useEffect(() => {
    if (state.isPlaying) setVideo(null)
  }, [state.isPlaying])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key !== "Escape") return
      // The app menu makes the page inert; other menus and dialogs are found by their markup
      if (barRef.current?.closest("[inert]")) return
      if (document.querySelector("dialog[open], [role=menu]")) return
      onOpenChange(false)
      toggleRef.current?.focus({ preventScroll: true })
    }
    // Capturing, so a menu that closes on the same key press is still there to be found
    window.addEventListener("keydown", handleKeyDown, true)
    return () => window.removeEventListener("keydown", handleKeyDown, true)
  }, [open, onOpenChange])

  function chooseTab(next: Tab) {
    setTab(next)
    if (next === "tracks") setVideo(null)
  }

  const loadingFirst = !state.ready && state.loading !== null
  const showSkips = open && tab === "tracks"

  return (
    <section
      ref={barRef}
      aria-label="Tag player"
      inert={hidden}
      className={`fixed bottom-(--panel-bottom,0px) z-[37] flex flex-col bg-[var(--bg-surface)] border-[var(--border)] shadow-[0_-2px_12px_rgba(0,0,0,0.28)] transition-[translate,bottom,right] duration-300 motion-reduce:transition-none
        portrait:left-0 portrait:right-0 portrait:border-t portrait:max-h-[min(65dvh,calc(100dvh-var(--header-height,0px)-5rem))]
        landscape:overflow-hidden landscape:w-[min(390px,calc(100%-var(--panel-right,0px)-env(safe-area-inset-left)))]
        tall:left-4 tall:mb-4 tall:border tall:rounded-2xl tall:max-h-[calc(100dvh-var(--header-height,0px)-2rem)]
        low:left-[env(safe-area-inset-left)] low:border-t low:border-r low:rounded-tr-2xl low:max-h-[calc(100dvh-var(--header-height,0px))]
        ${hidden ? "translate-y-[calc(100%+2rem)]" : ""}`}
    >
      {current && (
        <div className="absolute -top-px landscape:top-0 inset-x-0 h-0.5" aria-hidden="true">
          <div
            className="h-full bg-[var(--accent)]"
            style={{ width: `${state.duration ? (state.time / state.duration) * 100 : 0}%` }}
          />
        </div>
      )}

      <div className="shrink-0 w-full max-w-3xl mx-auto px-2 flex flex-wrap items-center">
        <button
          ref={toggleRef}
          type="button"
          className={`flex-1 min-w-0 min-h-12 px-2 py-0 flex items-center gap-2 text-left font-semibold ${QUIET_FOCUS}`}
          onClick={() => onOpenChange(!open)}
          aria-expanded={open}
          aria-controls={open ? "tag-player-content" : undefined}
          aria-label={`${title}, player`}
        >
          <ChevronUp
            size={20}
            className={`shrink-0 text-[var(--text-muted)] transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
          <span className="truncate">{title}</span>
        </button>

        {current && (
          <div className="shrink-0 flex items-center">
            {showSkips && (
              <SkipButton seconds={-SKIP_SECONDS} disabled={!state.ready} playback={playback} />
            )}
            <button
              type="button"
              className={BAR_BUTTON}
              onClick={() => {
                setVideo(null)
                playback.toggle()
              }}
              aria-label={loadingFirst ? "Loading, cancel" : state.isPlaying ? "Pause" : "Play"}
            >
              <span className="size-9 flex items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]">
                {loadingFirst ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : state.isPlaying ? (
                  <Pause size={20} fill="currentColor" />
                ) : (
                  <Play size={20} fill="currentColor" className="translate-x-px" />
                )}
              </span>
            </button>
            {showSkips && (
              <SkipButton seconds={SKIP_SECONDS} disabled={!state.ready} playback={playback} />
            )}
          </div>
        )}

        {open && hasTabs && <Tabs tab={tab} videoCount={videos.length} onChoose={chooseTab} />}
      </div>

      {/* Always mounted so screen readers announce the message when it appears */}
      <div role="alert" className="shrink-0 w-full max-w-3xl mx-auto px-4 text-sm">
        {failed && state.error?.kind === "download" && (
          <p className="m-0 pb-2">
            Couldn't download {failed.label}. Check your connection and try again.
          </p>
        )}
        {failed && state.error?.kind === "unplayable" && <UnplayableTrack track={failed} />}
      </div>

      {open && (
        <div
          id="tag-player-content"
          className="min-h-0 overflow-y-auto overscroll-contain w-full max-w-3xl mx-auto px-4 pt-1 pb-3"
          {...(hasTabs && { role: "tabpanel", "aria-labelledby": `tag-player-${tab}` })}
        >
          {tab === "videos" ? (
            <TagVideos
              videos={videos}
              playing={video}
              onChoose={(chosen) => {
                playback.pause()
                setVideo(chosen)
              }}
            />
          ) : (
            <>
              {current && (
                <div className="flex flex-col gap-2">
                  <fieldset
                    aria-label="Track"
                    className="m-0 p-0 border-0 min-w-0 grid gap-2 grid-cols-[repeat(auto-fit,minmax(4rem,1fr))]"
                  >
                    {playable.map((track) => (
                      <button
                        key={track.field}
                        type="button"
                        className={optionButton(track === current)}
                        aria-pressed={track === current}
                        aria-busy={state.loading === track.field}
                        onClick={() => playback.choose(track.field)}
                      >
                        {state.loading === track.field && (
                          <Loader2 size={14} className="shrink-0 animate-spin" />
                        )}
                        {track.label}
                      </button>
                    ))}
                  </fieldset>
                  <div className="min-w-0 flex flex-col gap-1">
                    <div className="flex items-center gap-3 text-[13px] tabular-nums text-[var(--text-muted)]">
                      <span>{formatTime(state.time)}</span>
                      <input
                        type="range"
                        min={0}
                        max={state.duration}
                        step={0.1}
                        value={state.time}
                        disabled={!state.ready}
                        onChange={(e) => playback.seek(Number(e.target.value))}
                        className="player-slider h-11! flex-1 min-w-0 disabled:opacity-40"
                        aria-label="Playback position"
                        aria-valuetext={`${formatTime(state.time)} of ${formatTime(state.duration)}`}
                      />
                      <span>{state.ready ? formatTime(state.duration) : "–:––"}</span>
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        className={`${optionButton(state.speed !== 1)} ${state.split ? "w-16 shrink-0" : "flex-1"}`}
                        onClick={() => playback.nextSpeed()}
                        aria-label={`Speed ${state.speed}x`}
                      >
                        {state.split ? `${state.speed}x` : `Speed ${state.speed}x`}
                      </button>
                      {state.split && (
                        <BalanceSlider
                          balance={state.balance}
                          onChange={(balance) => playback.setBalance(balance)}
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}
              {unplayable.map((track) => (
                <UnplayableTrack key={track.field} track={track} />
              ))}
            </>
          )}
        </div>
      )}

      {/* Its own element, as the panel already keeps clear of the screen's edge when it's below */}
      <div className="shrink-0 h-[max(0px,env(safe-area-inset-bottom)-var(--panel-bottom,0px))]" />
    </section>
  )
}

function SkipButton({
  seconds,
  disabled,
  playback,
}: {
  seconds: number
  disabled: boolean
  playback: TrackPlayback
}): ReactNode {
  const Icon = seconds < 0 ? RotateCcw : RotateCw
  const amount = Math.abs(seconds)
  return (
    <button
      type="button"
      className={BAR_BUTTON}
      disabled={disabled}
      onClick={() => playback.skip(seconds)}
      aria-label={`Skip ${seconds < 0 ? "back" : "forward"} ${amount} seconds`}
    >
      <Icon size={28} strokeWidth={1.75} />
      <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold leading-none">
        {amount}
      </span>
    </button>
  )
}

function BalanceSlider({
  balance,
  onChange,
}: {
  balance: number
  onChange: (balance: number) => void
}) {
  // Snapping would hold the arrow keys in the middle
  const usesKeys = useRef(false)

  return (
    <div className="flex-1 min-w-0 flex items-center gap-2 text-sm font-semibold text-[var(--text-muted)]">
      <span aria-hidden="true">L</span>
      <input
        type="range"
        min={-1}
        max={1}
        step={0.05}
        value={balance}
        onKeyDown={() => {
          usesKeys.current = true
        }}
        onPointerDown={() => {
          usesKeys.current = false
        }}
        onChange={(e) => {
          const value = Number(e.target.value)
          onChange(!usesKeys.current && Math.abs(value) < SNAP_DISTANCE ? 0 : value)
        }}
        className="player-slider h-11! flex-1 min-w-0"
        aria-label="Balance"
        aria-valuetext={formatBalance(balance)}
      />
      <span aria-hidden="true">R</span>
    </div>
  )
}

function UnplayableTrack({ track }: { track: Track }) {
  return (
    <p className="m-0 min-h-11 flex flex-wrap items-center gap-x-3 text-sm">
      <span>
        {track.label} ({track.type.toUpperCase()}) can't be played here.
      </span>
      <a
        href={track.url}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-11 inline-flex items-center gap-1.5"
        aria-label={`Download ${track.label}`}
      >
        <Download size={16} /> Download
      </a>
    </p>
  )
}

function Tabs({
  tab,
  videoCount,
  onChoose,
}: {
  tab: Tab
  videoCount: number
  onChoose: (tab: Tab) => void
}) {
  const listRef = useRef<HTMLDivElement>(null)
  const tabs: { id: Tab; label: string }[] = [
    { id: "tracks", label: "Tracks" },
    { id: "videos", label: `Videos (${videoCount})` },
  ]

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    const next = tab === "tracks" ? "videos" : "tracks"
    onChoose(next)
    listRef.current?.querySelector<HTMLElement>(`#tag-player-${next}`)?.focus()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="Kind"
      className="basis-full flex"
      onKeyDown={handleKeyDown}
    >
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          id={`tag-player-${id}`}
          type="button"
          role="tab"
          aria-selected={tab === id}
          aria-controls="tag-player-content"
          tabIndex={tab === id ? 0 : -1}
          className={`flex-1 min-h-11 px-3 py-0 rounded-none border-0 border-b-2 text-sm font-semibold whitespace-nowrap ${
            tab === id
              ? "border-[var(--accent)] text-[var(--accent)]"
              : "border-transparent text-[var(--text-muted)]"
          } ${QUIET_FOCUS}`}
          onClick={() => onChoose(id)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
