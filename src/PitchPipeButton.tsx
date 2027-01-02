import { type RefObject, useEffect, useRef } from "react"
import FloatingPill from "./FloatingPill"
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
  // Keeps the button out of the way of the controls below it
  hidden?: boolean
  // Gets the focus when the panel closes while the button is hidden
  focusWhenHidden?: RefObject<HTMLElement | null>
}

/** Floating button that opens the pitch pipe, next to the starting pitch on tags with a key. */
export default function PitchPipeButton({
  panel,
  onOpen,
  tagKey,
  aboveTabBar,
  faded = false,
  hidden = false,
  focusWhenHidden,
}: Props) {
  const openRef = useRef<HTMLButtonElement>(null)
  const note = tagKey ? getKeyNote(tagKey) : null

  // Only the user closing the panel goes through "closing"; leaving the screen doesn't
  useEffect(() => {
    if (panel !== "closing") return
    // Opening the tag player closes the panel too, and then the focus belongs to the player
    const focused = document.activeElement
    if (focused && focused !== document.body && !focused.closest("[inert]")) return
    const target = hidden ? focusWhenHidden : openRef
    target?.current?.focus({ preventScroll: true })
  }, [panel, hidden, focusWhenHidden])

  return (
    <FloatingPill
      data-opens-pitch-pipe
      faded={faded}
      hidden={hidden || panel === "open"}
      className={`right-[calc(0.875rem+env(safe-area-inset-right))] ${
        aboveTabBar
          ? // Above the controls on the Player screen, or beside them where the panel is too
            "bottom-[calc(4.625rem+env(safe-area-inset-bottom)+var(--message-space,0px)+var(--player-block-height,0px))] cramped:bottom-[calc(4.625rem+env(safe-area-inset-bottom)+var(--message-space,0px))]"
          : "bottom-[calc(1rem+max(env(safe-area-inset-bottom),var(--track-player-height,0px)))] landscape:bottom-[calc(1rem+env(safe-area-inset-bottom))]"
      }`}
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
    </FloatingPill>
  )
}
