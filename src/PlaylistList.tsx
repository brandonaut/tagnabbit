import { GripVertical, Music, Plus, Trash2, X } from "lucide-react"
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react"
import type { PlaylistTrack } from "./cache/playerFile"
import { publishHeight } from "./publishHeight"
import { trackName } from "./trackName"

interface PlaylistListProps {
  tracks: PlaylistTrack[]
  activeTrackId: string | null
  isPlaying: boolean
  // Whether the reorder handles and remove buttons are shown
  isEditing: boolean
  onEditingChange: (editing: boolean) => void
  editButtonRef: RefObject<HTMLButtonElement | null>
  errorMessage: string | null
  onDismissError: () => void
  onFilesAdded: (files: File[]) => void
  onSelectTrack: (track: PlaylistTrack) => void
  onRemoveTrack: (id: string) => void
  onDragHandlePointerDown: (e: React.PointerEvent, track: PlaylistTrack, index: number) => void
  onDragHandlePointerMove: (e: React.PointerEvent) => void
  onDragHandlePointerUp: (e: React.PointerEvent) => void
  onRowPointerDown: (e: React.PointerEvent<HTMLDivElement>, track: PlaylistTrack) => void
  onRowPointerMove: (e: React.PointerEvent<HTMLDivElement>, track: PlaylistTrack) => void
  onRowPointerUp: (e: React.PointerEvent<HTMLDivElement>, track: PlaylistTrack) => void
}

const BUTTON_RESET = "bg-transparent border-0"
// Hides the focus ring that the base styles also show after a tap
const QUIET_FOCUS = "[&:not(:focus-visible)]:outline-none"
const ICON_BUTTON = `shrink-0 size-11 p-0 flex items-center justify-center text-[var(--text-muted)] ${QUIET_FOCUS}`

export default function PlaylistList({
  tracks,
  activeTrackId,
  isPlaying,
  isEditing,
  onEditingChange,
  editButtonRef,
  errorMessage,
  onDismissError,
  onFilesAdded,
  onSelectTrack,
  onRemoveTrack,
  onDragHandlePointerDown,
  onDragHandlePointerMove,
  onDragHandlePointerUp,
  onRowPointerDown,
  onRowPointerMove,
  onRowPointerUp,
}: PlaylistListProps) {
  const rowRefs = useRef(new Map<string, HTMLLIElement>())
  const headerRef = useRef<HTMLDivElement>(null)
  const prevRectsRef = useRef(new Map<string, DOMRect>())
  const [isDraggingOver, setIsDraggingOver] = useState(false)

  // A lightweight FLIP: whenever the track order changes, each row is measured
  // before/after and given a compensating transform that immediately animates
  // back to zero, so reordering (including live drag steps) settles into its
  // new position with a small slide rather than an instant jump.
  useLayoutEffect(() => {
    const newRects = new Map<string, DOMRect>()
    for (const track of tracks) {
      const el = rowRefs.current.get(track.id)
      if (el) newRects.set(track.id, el.getBoundingClientRect())
    }
    for (const track of tracks) {
      const el = rowRefs.current.get(track.id)
      const prev = prevRectsRef.current.get(track.id)
      const next = newRects.get(track.id)
      if (!(el && prev && next)) continue
      const deltaY = prev.top - next.top
      if (deltaY === 0) continue
      el.style.transition = "none"
      el.style.transform = `translateY(${deltaY}px)`
      el.getBoundingClientRect() // force a reflow so the starting transform registers
      requestAnimationFrame(() => {
        el.style.transition = "transform 200ms ease"
        el.style.transform = ""
      })
    }
    prevRectsRef.current = newRects
  }, [tracks])

  // Includes an error below the header. The pitch pipe leaves this height free.
  useEffect(() => {
    if (headerRef.current) return publishHeight(headerRef.current, "--player-header-height")
  }, [])

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length > 0) onFilesAdded(files)
    e.target.value = ""
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDraggingOver(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) onFilesAdded(files)
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div ref={headerRef} className="relative shrink-0">
        {/* The title matches AppTitle's size and position on the Tags screen */}
        <div className="shrink-0 h-[65px] flex items-center pl-4 pr-1.5 border-b border-[var(--border)]">
          <h1 className="m-0 text-2xl font-bold">Player</h1>
          {tracks.length > 0 && (
            <span className="ml-2.5 mt-1 text-sm text-[var(--text-muted)]">
              {tracks.length} {tracks.length === 1 ? "track" : "tracks"}
            </span>
          )}
          <div className="ml-auto flex items-center text-[var(--accent)]">
            {tracks.length > 0 && (
              <button
                ref={editButtonRef}
                type="button"
                className={`h-11 px-3 py-0 text-sm font-semibold ${QUIET_FOCUS}`}
                onClick={() => onEditingChange(!isEditing)}
                aria-label={isEditing ? "Done editing playlist" : "Edit playlist"}
              >
                {isEditing ? "Done" : "Edit"}
              </button>
            )}
            <label className="size-11 flex items-center justify-center rounded-lg cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-[var(--accent)]">
              <Plus size={22} />
              <input
                type="file"
                accept="audio/*"
                multiple
                className="sr-only"
                aria-label="Add to playlist"
                onChange={handleFileInputChange}
              />
            </label>
          </div>
        </div>

        {errorMessage && (
          <div
            // Covers the header on phones held sideways, which have no height left for another row
            className="flex items-center justify-between gap-2 px-4 py-2 text-sm low:absolute low:inset-0 low:bg-[var(--bg)]"
            style={{ color: "var(--accent)" }}
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              className={BUTTON_RESET}
              style={{ color: "var(--accent)" }}
              onClick={onDismissError}
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>

      {/* biome-ignore lint/a11y/noStaticElementInteractions: drag-and-drop zone; the header file picker covers keyboard/non-drag use */}
      <div
        // The pitch pipe or its button covers the end of the list, unless it's beside the controls.
        // The extra space leaves the height of a track, so the list can't be scrolled out of view.
        className={`flex-1 min-h-0 overflow-y-auto ${tracks.length > 0 ? "[--button-space:4.625rem]" : "[--button-space:0px]"} pb-[max(var(--button-space),min(var(--panel-height,0px),100dvh-6.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom)-var(--player-header-height,0px)-var(--player-block-height,0px)))] cramped:pb-0`}
        style={{
          outline: isDraggingOver ? "2px dashed var(--accent)" : undefined,
          outlineOffset: "-2px",
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDraggingOver(true)
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDrop}
      >
        {tracks.length === 0 ? (
          <label
            className="flex flex-col items-center justify-center gap-2 h-full px-4 text-center cursor-pointer"
            style={{ color: "var(--text-muted)" }}
          >
            <Music size={32} />
            <span>Playlist is empty — tap to add audio files</span>
            <input
              type="file"
              accept="audio/*"
              multiple
              className="hidden"
              onChange={handleFileInputChange}
            />
          </label>
        ) : (
          <ul className="m-0 p-0 list-none">
            {tracks.map((track, index) => {
              const isActive = track.id === activeTrackId
              const name = trackName(track.name)
              return (
                <li
                  key={track.id}
                  data-playlist-row
                  ref={(el) => {
                    if (el) rowRefs.current.set(track.id, el)
                    else rowRefs.current.delete(track.id)
                  }}
                  className="relative overflow-hidden border-b border-[var(--border)] touch-pan-y"
                >
                  {/* Swipe reveal — hidden behind the row's own background until the
                      foreground below slides away during a swipe. */}
                  <div
                    className="absolute inset-0 flex items-center justify-center px-4 bg-red-500 text-white"
                    aria-hidden="true"
                  >
                    <Trash2 size={18} />
                  </div>

                  <div
                    className={`relative flex items-center h-12 bg-[var(--bg)] ${isEditing ? "px-1.5" : ""}`}
                    onPointerDown={(e) => onRowPointerDown(e, track)}
                    onPointerMove={(e) => onRowPointerMove(e, track)}
                    onPointerUp={(e) => onRowPointerUp(e, track)}
                    onPointerCancel={(e) => onRowPointerUp(e, track)}
                  >
                    {isEditing && (
                      <button
                        type="button"
                        className={`${ICON_BUTTON} cursor-grab touch-none`}
                        aria-label={`Drag to reorder ${name}`}
                        onPointerDown={(e) => {
                          e.stopPropagation()
                          onDragHandlePointerDown(e, track, index)
                        }}
                        onPointerMove={(e) => {
                          e.stopPropagation()
                          onDragHandlePointerMove(e)
                        }}
                        onPointerUp={(e) => {
                          e.stopPropagation()
                          onDragHandlePointerUp(e)
                        }}
                        onPointerCancel={(e) => {
                          e.stopPropagation()
                          onDragHandlePointerUp(e)
                        }}
                      >
                        <GripVertical size={16} />
                      </button>
                    )}

                    {isActive && <LevelMeter moving={isPlaying} indented={!isEditing} />}

                    <button
                      type="button"
                      className={`flex-1 min-w-0 h-full py-0 rounded-none text-left truncate ${QUIET_FOCUS} focus-visible:-outline-offset-4 ${
                        isActive
                          ? "px-2.5 font-semibold text-[var(--accent)]"
                          : isEditing
                            ? "px-2.5"
                            : "px-4"
                      }`}
                      aria-current={isActive ? "true" : undefined}
                      onClick={() => onSelectTrack(track)}
                    >
                      {name}
                    </button>

                    {isEditing && (
                      <button
                        type="button"
                        className={ICON_BUTTON}
                        aria-label={`Remove ${name}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => onRemoveTrack(track.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

// Marks the current track; the bars move while it plays
function LevelMeter({ moving, indented }: { moving: boolean; indented: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`level-meter shrink-0 w-4 h-4 flex items-end gap-0.5 ${indented ? "ml-4" : ""}`}
      data-moving={moving}
    >
      <span className="h-[45%]" />
      <span className="h-full" />
      <span className="h-[65%]" />
    </span>
  )
}
