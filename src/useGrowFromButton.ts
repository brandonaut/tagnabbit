import { type RefObject, useLayoutEffect, useRef } from "react"
import { panelOrigin } from "./panelOrigin"

// Keep in step with the duration class in PlayerPage
const ANIMATION_MS = 280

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
function animateFromButton(panel: HTMLElement, buttonSelector: string): Animation[] {
  const button = document.querySelector(buttonSelector)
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

interface Options {
  // Its first child holds all of its contents
  panelRef: RefObject<HTMLElement | null>
  // Selects the button that opens the panel. It has to stay in the page while the panel is open.
  button: string
  open: boolean
  // Called once the panel is out of view
  onClosed: () => void
}

/**
 * Lets a panel grow out of its button when it's mounted, and shrink back into it once `open` is
 * false. Closing halfway through turns it around from where it is.
 */
export function useGrowFromButton({ panelRef, button, open, onClosed }: Options) {
  const animationsRef = useRef<Animation[]>([])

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
      animationsRef.current = animateFromButton(panel, button)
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
  }, [panelRef, button, open, onClosed])

  useLayoutEffect(
    () => () => {
      for (const animation of animationsRef.current) animation.cancel()
      animationsRef.current = []
    },
    [],
  )
}
