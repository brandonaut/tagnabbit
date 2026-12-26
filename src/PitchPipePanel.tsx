import { type PointerEvent, useEffect, useLayoutEffect, useRef, useState } from "react"
import Tuner from "./Tuner"

export type PanelState = "closed" | "open" | "closing"

// Keep in step with the duration classes here and in PlayerPage
const SLIDE_MS = 280
// How far the handle has to be dragged to close the panel, and to count as a drag at all
const CLOSE_PX = 60
const DRAG_PX = 6

// The orientation decides the edge here and in the portrait: and landscape: classes
function isLandscape(): boolean {
  return window.matchMedia("(orientation: landscape)").matches
}

interface Props {
  state: Exclude<PanelState, "closed">
  // Whether the screen has a tab bar, which the panel then sits above
  aboveTabBar: boolean
  // Called when the user closes the panel, and again once it's out of view
  onClose: () => void
  onClosed: () => void
}

/**
 * The pitch pipe, at the bottom edge in portrait and the right edge in landscape. Publishes its
 * size as --panel-bottom or --panel-right on the root element, so screens can make room for it.
 */
export default function PitchPipePanel({ state, aboveTabBar, onClose, onClosed }: Props) {
  const panelRef = useRef<HTMLElement>(null)
  const handleRef = useRef<HTMLButtonElement>(null)
  const dragRef = useRef<{ pointerId: number; from: number } | null>(null)
  const draggedRef = useRef(false)
  const [drag, setDrag] = useState<number | null>(null)
  const open = state === "open"

  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel || !open) return
    const root = document.documentElement.style
    const publish = () => {
      const landscape = isLandscape()
      root.setProperty("--panel-bottom", landscape ? "0px" : `${panel.offsetHeight}px`)
      root.setProperty("--panel-right", landscape ? `${panel.offsetWidth}px` : "0px")
    }
    publish()
    const observer = new ResizeObserver(publish)
    observer.observe(panel)
    return () => {
      observer.disconnect()
      root.removeProperty("--panel-bottom")
      root.removeProperty("--panel-right")
    }
  }, [open])

  // The button that opened the panel is gone, so focus has to go somewhere
  useEffect(() => {
    if (open) handleRef.current?.focus({ preventScroll: true })
  }, [open])

  useEffect(() => {
    if (open) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timer = setTimeout(onClosed, reduced ? 0 : SLIDE_MS)
    return () => clearTimeout(timer)
  }, [open, onClosed])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return
      // The app menu makes the panel inert; other menus and dialogs are found by their markup
      if (panelRef.current?.closest("[inert]")) return
      if (document.querySelector("dialog[open], [role=menu]")) return
      onClose()
    }
    // Capturing, so a menu that closes on the same key press is still there to be found
    window.addEventListener("keydown", handleKeyDown, true)
    return () => window.removeEventListener("keydown", handleKeyDown, true)
  }, [open, onClose])

  function position(e: PointerEvent): number {
    return isLandscape() ? e.clientX : e.clientY
  }

  function handlePointerDown(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || !e.isPrimary) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { pointerId: e.pointerId, from: position(e) }
    draggedRef.current = false
  }

  function handlePointerMove(e: PointerEvent) {
    if (dragRef.current?.pointerId !== e.pointerId) return
    const distance = position(e) - dragRef.current.from
    if (Math.abs(distance) > DRAG_PX) draggedRef.current = true
    if (draggedRef.current) setDrag(Math.max(0, distance))
  }

  function handlePointerUp(e: PointerEvent) {
    if (dragRef.current?.pointerId !== e.pointerId) return
    const distance = position(e) - dragRef.current.from
    dragRef.current = null
    setDrag(null)
    if (e.type === "pointerup" && distance > CLOSE_PX) onClose()
  }

  return (
    <section
      ref={panelRef}
      aria-label="Pitch pipe"
      inert={!open}
      className={`fixed right-0 z-[39] flex bg-[var(--bg-surface)] border-[var(--border)] shadow-[0_0_20px_rgba(0,0,0,0.3)]
        portrait:left-0 portrait:flex-col portrait:border-t portrait:rounded-t-2xl
        landscape:top-0 landscape:border-l landscape:pt-(--header-height) landscape:pr-[env(safe-area-inset-right)]
        [--away:0_100%] landscape:[--away:100%_0] starting:[translate:var(--away)]
        ${
          aboveTabBar
            ? // Slightly less than the tab bar's height, so the two meet without a gap
              "bottom-[calc(3.5rem+env(safe-area-inset-bottom))] portrait:max-h-[calc(100dvh-3.5rem-env(safe-area-inset-bottom)-env(safe-area-inset-top)-var(--player-header-height,0px)-var(--player-block-height,0px))]"
            : "bottom-0 pb-[env(safe-area-inset-bottom)] portrait:max-h-[calc(100dvh-env(safe-area-inset-top))]"
        }
        ${drag === null ? "transition-[translate] duration-[280ms] ease-out motion-reduce:transition-none" : ""}
        ${open ? "" : "[translate:var(--away)]"}`}
      style={
        drag === null ? undefined : { translate: isLandscape() ? `${drag}px 0` : `0 ${drag}px` }
      }
    >
      <button
        ref={handleRef}
        type="button"
        className="shrink-0 p-0 flex items-center justify-center touch-none cursor-grab portrait:h-7 portrait:w-full landscape:w-7 [&:not(:focus-visible)]:outline-none focus-visible:-outline-offset-4"
        aria-label="Close pitch pipe"
        title="Close pitch pipe"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={(e) => {
          // Letting go after a drag also clicks. Keyboard clicks have no detail.
          if (e.detail === 0 || !draggedRef.current) onClose()
        }}
      >
        <span className="rounded-full bg-[var(--text-muted)] h-[5px] w-10 landscape:h-10 landscape:w-[5px]" />
      </button>
      <Tuner active={open} />
    </section>
  )
}
