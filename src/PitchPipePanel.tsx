import { useEffect, useLayoutEffect, useRef } from "react"
import Tuner from "./Tuner"
import { useGrowFromButton } from "./useGrowFromButton"

export type PanelState = "closed" | "open" | "closing"

interface Props {
  state: Exclude<PanelState, "closed">
  // Whether the screen has a tab bar, which the panel then sits above
  aboveTabBar: boolean
  // Called when the user closes the panel, and again once it's out of view
  onClose: () => void
  onClosed: () => void
}

/**
 * The pitch pipe, a card in the bottom right corner. Publishes the space it takes up there as
 * --panel-width and --panel-height on the root element, so screens can make room for it.
 */
export default function PitchPipePanel({ state, aboveTabBar, onClose, onClosed }: Props) {
  const panelRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLButtonElement>(null)
  const open = state === "open"

  // Before the effect that publishes the size, which can move the button
  useGrowFromButton({ panelRef, button: "[data-opens-pitch-pipe]", open, onClosed })

  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel || !open) return
    const root = document.documentElement.style
    const publish = () => {
      const { marginRight, marginBottom } = getComputedStyle(panel)
      root.setProperty("--panel-width", `${panel.offsetWidth + Number.parseFloat(marginRight)}px`)
      root.setProperty(
        "--panel-height",
        `${panel.offsetHeight + Number.parseFloat(marginBottom)}px`,
      )
    }
    publish()
    const observer = new ResizeObserver(publish)
    observer.observe(panel)
    // Rotating can change only the margins
    window.addEventListener("resize", publish)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", publish)
      root.removeProperty("--panel-width")
      root.removeProperty("--panel-height")
    }
  }, [open])

  // The button that opened the panel is hidden, so focus has to go somewhere
  useEffect(() => {
    if (open) titleRef.current?.focus({ preventScroll: true })
  }, [open])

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

  return (
    <section
      ref={panelRef}
      aria-label="Pitch pipe"
      inert={!open}
      // --below and --above are what the panel keeps clear of
      className={`fixed right-0 bottom-(--below) z-[39] flex flex-col bg-[var(--bg-surface)] border-[var(--border)] shadow-[0_0_20px_rgba(0,0,0,0.3)]
        max-h-[calc(100dvh-var(--below)-var(--above))] border-t border-l rounded-tl-2xl low:pr-[env(safe-area-inset-right)]
        tall:max-h-[calc(100dvh-var(--below)-var(--above)-2rem)] tall:mr-4 tall:mb-4 tall:border tall:rounded-2xl
        ${
          aboveTabBar
            ? // Slightly less than the tab bar's height, so the two meet without a gap. Above the
              // controls on the Player screen, or beside them if there isn't enough height.
              "[--below:calc(3.5rem+env(safe-area-inset-bottom)+var(--player-block-height,0px))] [--above:calc(env(safe-area-inset-top)+var(--player-header-height,0px))] cramped:[--below:calc(3.5rem+env(safe-area-inset-bottom))] cramped:[--above:env(safe-area-inset-top)]"
            : // In the corner, or above the tag player's pill if there's no room beside it. Without a pill
              // its height is 0, and so are the safe area, border and corner that depend on it.
              "[--below:0px] narrow:[--below:calc(var(--pill)+min(var(--pill),env(safe-area-inset-bottom)))] [--pill:var(--player-pill-height,0px)] [--above:var(--header-height,0px)] pb-[max(0px,env(safe-area-inset-bottom)-var(--below))] narrow:border-b-[length:min(1px,var(--pill))] narrow:rounded-bl-[min(1rem,var(--pill))]"
        }`}
    >
      <Tuner active={open} onClose={onClose} titleRef={titleRef} />
    </section>
  )
}
