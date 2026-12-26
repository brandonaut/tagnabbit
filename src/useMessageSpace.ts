import { type RefObject, useEffect } from "react"

const GAP_PX = 16

/**
 * Publishes the height of a message above the tab bar as --message-space on the root element, so
 * lists can scroll clear of it and the pitch pipe button can sit above it.
 */
export function useMessageSpace(ref: RefObject<HTMLElement | null>, shown = true) {
  useEffect(() => {
    const message = ref.current
    if (!shown || !message) return
    const root = document.documentElement.style
    const observer = new ResizeObserver(() => {
      root.setProperty("--message-space", `${message.offsetHeight + GAP_PX}px`)
    })
    observer.observe(message)
    return () => {
      observer.disconnect()
      root.removeProperty("--message-space")
    }
  }, [ref, shown])
}
