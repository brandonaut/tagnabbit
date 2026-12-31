import { useEffect, useLayoutEffect, useRef } from "react"
import { panelOrigin } from "./panelOrigin"
import Tuner from "./Tuner"

export type PanelState = "closed" | "open" | "closing"

// Keep in step with the duration class in PlayerPage
const ANIMATION_MS = 280

interface Props {
  state: Exclude<PanelState, "closed">
  // Whether the screen has a tab bar, which the panel then sits above
  aboveTabBar: boolean
  // Called when the user closes the panel, and again once it's out of view
  onClose: () => void
  onClosed: () => void
}

/** Where the button is once screens that are making room for the panel have finished moving. */
function settledRect(button: Element): DOMRect {
  const moving = document
    .getAnimations()
    .filter(
      (a): a is CSSTransition =>
        a instanceof CSSTransition &&
        a.effect instanceof KeyframeEffect &&
        !!a.effect.target?.contains(button),
    )
    .map((animation) => ({ animation, time: animation.currentTime }))
  for (const { animation } of moving) {
    // Just before the end, because a finished transition would be removed
    animation.currentTime = Number(animation.effect?.getComputedTiming().endTime) - 0.01
  }
  const rect = button.getBoundingClientRect()
  for (const { animation, time } of moving) animation.currentTime = time
  return rect
}

/** Animates the panel out of the button that opens it. Reversed, the same closes it. */
function animateFromButton(panel: HTMLElement): Animation[] {
  const button = document.querySelector("[data-opens-pitch-pipe]")
  const contents = panel.firstElementChild
  if (!button || !contents) return []

  const origin = panelOrigin(settledRect(button), panel.getBoundingClientRect())
  const timing: KeyframeAnimationOptions = {
    duration: ANIMATION_MS,
    easing: "cubic-bezier(0.3, 0.8, 0.2, 1)",
    fill: "both",
  }
  if (origin.kind === "outside") {
    panel.style.transformOrigin = `${origin.x}px ${origin.y}px`
    return [
      panel.animate({ scale: [0.18, 1] }, timing),
      panel.animate({ opacity: [0, 1, 1], offset: [0, 0.6, 1] }, timing),
    ]
  }
  const { top, right, bottom, left } = origin
  return [
    panel.animate(
      {
        clipPath: [
          `inset(${top}px ${right}px ${bottom}px ${left}px round 26px)`,
          // Leaves room for the shadow
          "inset(-30px -30px -30px -30px round 16px)",
        ],
        backgroundColor: [
          "color-mix(in srgb, var(--accent) 16%, var(--bg-surface))",
          "var(--bg-surface)",
        ],
      },
      timing,
    ),
    contents.animate({ opacity: [0, 1] }, timing),
  ]
}

/**
 * The pitch pipe, a card in the bottom right corner. Publishes the space it takes up there as
 * --panel-width and --panel-height on the root element, so screens can make room for it.
 */
export default function PitchPipePanel({ state, aboveTabBar, onClose, onClosed }: Props) {
  const panelRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLButtonElement>(null)
  const animationsRef = useRef<Animation[]>([])
  const open = state === "open"

  // Before the effect that publishes the size, which can move the button
  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (!open) onClosed()
      return
    }
    if (animationsRef.current.length > 0) {
      // Still on its way, so it turns around from where it is
      for (const animation of animationsRef.current) animation.reverse()
    } else {
      animationsRef.current = animateFromButton(panel)
      if (!open) for (const animation of animationsRef.current) animation.reverse()
    }
    const [first] = animationsRef.current
    if (!first) {
      if (!open) onClosed()
      return
    }
    first.onfinish = () => {
      if (!open) {
        onClosed()
        return
      }
      for (const animation of animationsRef.current) animation.cancel()
      animationsRef.current = []
    }
  }, [open, onClosed])

  useLayoutEffect(
    () => () => {
      for (const animation of animationsRef.current) animation.cancel()
      animationsRef.current = []
    },
    [],
  )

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
            : "[--below:var(--track-player-height,0px)] [--above:var(--header-height,0px)] landscape:[--below:0px] pb-[max(0px,env(safe-area-inset-bottom)-var(--below))]"
        }`}
    >
      <Tuner active={open} onClose={onClose} titleRef={titleRef} />
    </section>
  )
}
