import { type RefObject, useEffect } from "react"
import { publishHeight } from "./publishHeight"

const GAP_PX = 16

/**
 * Publishes the height of a message above the tab bar as --message-space on the root element, so
 * lists can scroll clear of it and the pitch pipe button can sit above it.
 */
export function useMessageSpace(ref: RefObject<HTMLElement | null>, shown = true) {
  useEffect(() => {
    const message = ref.current
    if (!shown || !message) return
    return publishHeight(message, "--message-space", GAP_PX)
  }, [ref, shown])
}
