import { useEffect, useRef } from "react"
import { getKeyNote } from "./notes"
import PitchPipeIcon from "./PitchPipeIcon"
import type { PanelState } from "./PitchPipePanel"
import StartingPitch from "./StartingPitch"

interface Props {
  panel: PanelState
  onOpen: () => void
  // The tag page's raw key, e.g. "Major:Bb"
  tagKey?: string
  // Whether the screen has a tab bar, which the button then sits above, along with any message
  aboveTabBar: boolean
  faded?: boolean
}

/** Floating button that opens the pitch pipe, next to the starting pitch on tags with a key. */
export default function PitchPipeButton({
  panel,
  onOpen,
  tagKey,
  aboveTabBar,
  faded = false,
}: Props) {
  const openRef = useRef<HTMLButtonElement>(null)
  const note = tagKey ? getKeyNote(tagKey) : null

  // Only the user closing the panel goes through "closing"; leaving the screen doesn't
  useEffect(() => {
    if (panel !== "closing") return
    // Opening the tag player closes the panel too, and then the focus belongs to the player
    const focused = document.activeElement
    if (focused && focused !== document.body && !focused.closest("[inert]")) return
    openRef.current?.focus({ preventScroll: true })
  }, [panel])

  return (
    // Keeps its place while the pitch pipe is open, which closes back into it
    <div
      data-opens-pitch-pipe
      className={`fixed right-[calc(0.875rem+env(safe-area-inset-right))] z-[38] h-13 flex rounded-full bg-[color-mix(in_srgb,var(--accent)_16%,var(--bg-surface))] text-[var(--accent)] shadow-[0_3px_12px_rgba(0,0,0,0.35)] transition-opacity duration-300 has-[:active]:opacity-100 has-[:focus-visible]:opacity-100 has-[[data-playing]]:opacity-100 ${
        aboveTabBar
          ? "bottom-[calc(4.625rem+env(safe-area-inset-bottom)+var(--message-space,0px))]"
          : "bottom-[calc(1rem+max(env(safe-area-inset-bottom),var(--track-player-height,0px)))] landscape:bottom-[calc(1rem+env(safe-area-inset-bottom))]"
      } ${faded ? "opacity-35" : ""} ${panel === "open" ? "invisible" : ""}`}
    >
      {note && <StartingPitch note={note} />}
      <button
        ref={openRef}
        type="button"
        className={`h-full w-13 p-0 flex items-center justify-center [&:not(:focus-visible)]:outline-none ${
          note
            ? "pr-1 rounded-l-none rounded-r-full border-0 border-l border-l-[var(--accent)]/35"
            : "rounded-full"
        }`}
        onClick={onOpen}
        aria-label="Open pitch pipe"
        title="Open pitch pipe"
      >
        <PitchPipeIcon size={24} />
      </button>
    </div>
  )
}
