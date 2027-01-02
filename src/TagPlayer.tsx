import { ChevronDown, Download, Loader2, Pause, Play, RotateCcw, RotateCw } from "lucide-react"
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import type { Tag, TagVideo } from "./api/tags"
import { formatBalance } from "./formatBalance"
import { formatTime } from "./formatTime"
import type { PanelState } from "./PitchPipePanel"
import { publishHeight, publishWidth } from "./publishHeight"
import TagPlayerPill, { isLoadingFirst, playLabel } from "./TagPlayerPill"
import TagVideos from "./TagVideos"
import { type PlaybackState, TrackPlayback } from "./trackPlayback"
import { getTracks, type Track } from "./tracks"
import { useGrowFromButton } from "./useGrowFromButton"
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

// Selects the closed player
const PILL = "[data-opens-tag-player]"

type Tab = "tracks" | "videos"

interface Props {
  tag: Tag
  panel: PanelState
  // These have to keep their identity between renders, as effects depend on them
  onOpen: () => void
  // Called when the user closes the player, and again once it's out of view
  onClose: () => void
  onClosed: () => void
  // Lets the sheet music show through the closed player
  faded: boolean
}

/** The player of a tag page, for tags that have something to play: a pill that opens a card. */
export default function TagPlayer({ tag, ...props }: Props) {
  const tracks = useMemo(() => getTracks(tag), [tag])
  const videos = tag.videos ?? []
  if (tracks.playable.length + tracks.unplayable.length + videos.length === 0) return null
  // Playback keeps the tracks it starts with, and they can change when the catalog is replaced
  const key = tracks.playable.map((t) => `${t.field}.${t.type}`).join()
  return <Player key={key} {...tracks} videos={videos} {...props} />
}

interface Contents {
  playable: Track[]
  unplayable: Track[]
  videos: TagVideo[]
}

type PlayerProps = Omit<Props, "tag"> & Contents

function Player({ panel, onOpen, onClose, onClosed, faded, ...contents }: PlayerProps) {
  const { playable, unplayable } = contents
  const [playback] = useState(() => new TrackPlayback(playable))
  const state = useSyncExternalStore(playback.subscribe, playback.getState)
  const pillButtonRef = useRef<HTMLButtonElement>(null)
  // Whether the card takes the focus when it opens
  const takesFocus = useRef(false)
  const current = playable.find((t) => t.field === state.current)
  const failed = playable.find((t) => t.field === state.error?.field)

  useWakeLock(state.isPlaying)

  useEffect(() => () => playback.dispose(), [playback])

  // The closed player has no room for a message. Opening hides the pill, so focus can't stay there.
  useEffect(() => {
    if (!state.error) return
    takesFocus.current = !!document.activeElement?.closest(PILL)
    onOpen()
  }, [state.error, onOpen])

  // Only the user closing the player goes through "closing"; leaving the tag doesn't
  useEffect(() => {
    if (panel !== "closing") return
    // Opening the pitch pipe closes the player too, and then the focus belongs to the pitch pipe
    const focused = document.activeElement
    if (focused && focused !== document.body && !focused.closest("[inert]")) return
    pillButtonRef.current?.focus({ preventScroll: true })
  }, [panel])

  return (
    <>
      <TagPlayerPill
        openRef={pillButtonRef}
        current={current}
        state={state}
        onlyVideos={playable.length + unplayable.length === 0}
        hidden={panel === "open"}
        faded={faded}
        onOpen={() => {
          takesFocus.current = true
          onOpen()
        }}
        onTogglePlay={() => playback.toggle()}
      />
      {/* Always mounted, unlike the card, so screen readers announce the message when it appears */}
      <div role="alert" className="sr-only">
        {failed && state.error?.kind === "download" && downloadError(failed)}
        {failed && state.error?.kind === "unplayable" && unplayableError(failed)}
      </div>
      {panel !== "closed" && (
        <PlayerCard
          {...contents}
          playback={playback}
          state={state}
          current={current}
          failed={failed}
          open={panel === "open"}
          takesFocus={takesFocus}
          onClose={onClose}
          onClosed={onClosed}
        />
      )}
    </>
  )
}

function downloadError(track: Track): string {
  return `Couldn't download ${track.label}. Check your connection and try again.`
}

function unplayableError(track: Track): string {
  return `${track.label} (${track.type.toUpperCase()}) can't be played here.`
}

interface CardProps extends Contents {
  playback: TrackPlayback
  state: PlaybackState
  current: Track | undefined
  // The track that the error is about
  failed: Track | undefined
  open: boolean
  takesFocus: RefObject<boolean>
  onClose: () => void
  onClosed: () => void
}

/**
 * The open player. Spans the screen in portrait, and is a card in the corner in landscape, with the
 * same layout inside, narrow enough for the pitch pipe button beside it. Publishes its size on the
 * root element.
 */
function PlayerCard({
  playable,
  unplayable,
  videos,
  playback,
  state,
  current,
  failed,
  open,
  takesFocus,
  onClose,
  onClosed,
}: CardProps) {
  const [chosenTab, setTab] = useState<Tab>("tracks")
  const [video, setVideo] = useState<TagVideo | null>(null)
  const cardRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLButtonElement>(null)

  const hasTracks = playable.length + unplayable.length > 0
  const hasTabs = hasTracks && videos.length > 0
  const tab: Tab = !hasTracks ? "videos" : hasTabs ? chosenTab : "tracks"
  const title = current?.label ?? (hasTracks ? "Learning tracks" : "Videos")

  useGrowFromButton({ panelRef: cardRef, button: PILL, open, onClosed })

  // Before the browser paints, so the pitch pipe finds its button in its final place, whether it
  // opens or closes
  useLayoutEffect(() => {
    const card = cardRef.current
    if (!card || !open) return
    const stopHeight = publishHeight(card, "--track-player-height")
    const stopWidth = publishWidth(card, "--track-player-width")
    return () => {
      stopHeight()
      stopWidth()
    }
  }, [open])

  useEffect(() => {
    if (open && takesFocus.current) titleRef.current?.focus({ preventScroll: true })
  }, [open, takesFocus])

  // Opened again before it was out of view, the player starts afresh. Until then the video's place
  // is kept, so the card doesn't shrink while it closes.
  useLayoutEffect(() => {
    if (!open) return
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
      if (cardRef.current?.closest("[inert]")) return
      if (document.querySelector("dialog[open], [role=menu]")) return
      onClose()
    }
    // Capturing, so a menu that closes on the same key press is still there to be found
    window.addEventListener("keydown", handleKeyDown, true)
    return () => window.removeEventListener("keydown", handleKeyDown, true)
  }, [open, onClose])

  function chooseTab(next: Tab) {
    setTab(next)
    if (next === "tracks") setVideo(null)
  }

  const showSkips = tab === "tracks"

  return (
    <section
      ref={cardRef}
      aria-label="Tag player"
      inert={!open}
      className={`fixed bottom-0 z-[39] flex flex-col bg-[var(--bg-surface)] border-[var(--border)] shadow-[0_-2px_12px_rgba(0,0,0,0.28)]
        portrait:left-0 portrait:right-0 portrait:border-t portrait:max-h-[min(65dvh,calc(100dvh-var(--header-height,0px)-5rem))]
        landscape:overflow-hidden landscape:w-[min(390px,calc(100%-8rem-env(safe-area-inset-left)-env(safe-area-inset-right)))]
        tall:left-4 tall:max-w-[calc(100%-9rem)] tall:mb-4 tall:border tall:rounded-2xl tall:max-h-[calc(100dvh-var(--header-height,0px)-2rem)]
        low:left-[env(safe-area-inset-left)] low:border-t low:border-r low:rounded-tr-2xl low:max-h-[calc(100dvh-var(--header-height,0px))]`}
    >
      <div className="min-h-0 flex flex-col">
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
            ref={titleRef}
            type="button"
            className={`flex-1 min-w-0 min-h-12 px-2 py-0 flex items-center gap-2 text-left font-semibold ${QUIET_FOCUS}`}
            onClick={onClose}
            aria-label={`${title}, close player`}
          >
            <ChevronDown size={20} className="shrink-0 text-[var(--text-muted)]" />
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
                aria-label={playLabel(state, current)}
              >
                <span className="size-9 flex items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]">
                  {isLoadingFirst(state) ? (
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

          {hasTabs && <Tabs tab={tab} videoCount={videos.length} onChoose={chooseTab} />}
        </div>

        <div className="shrink-0 w-full max-w-3xl mx-auto px-4 text-sm">
          {failed && state.error?.kind === "download" && (
            <p className="m-0 pb-2">{downloadError(failed)}</p>
          )}
          {failed && state.error?.kind === "unplayable" && <UnplayableTrack track={failed} />}
        </div>

        <div
          id="tag-player-content"
          className="min-h-0 overflow-y-auto overscroll-contain w-full max-w-3xl mx-auto px-4 pt-1 pb-3"
          {...(hasTabs && { role: "tabpanel", "aria-labelledby": `tag-player-${tab}` })}
        >
          {tab === "videos" ? (
            <TagVideos
              videos={videos}
              playing={video}
              stopped={!open}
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

        <div className="shrink-0 h-[env(safe-area-inset-bottom)]" />
      </div>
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
      <span>{unplayableError(track)}</span>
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
