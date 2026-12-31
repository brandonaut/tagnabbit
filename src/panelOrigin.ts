export type Rect = Pick<DOMRect, "left" | "top" | "right" | "bottom">

/** Where the pitch pipe's opening starts, in pixels relative to the panel. */
export type PanelOrigin =
  // The button lies where the panel appears, so its shape can widen into the panel
  | { kind: "inside"; top: number; right: number; bottom: number; left: number }
  // The button is elsewhere, and the panel grows out of its center
  | { kind: "outside"; x: number; y: number }

// The button may stick out a little, as its distance to the screen's edge differs from the panel's
const TOLERANCE_PX = 8

export function panelOrigin(button: Rect, panel: Rect): PanelOrigin {
  const top = button.top - panel.top
  const right = panel.right - button.right
  const bottom = panel.bottom - button.bottom
  const left = button.left - panel.left
  if (Math.min(top, right, bottom, left) >= -TOLERANCE_PX) {
    return {
      kind: "inside",
      top: Math.max(0, top),
      right: Math.max(0, right),
      bottom: Math.max(0, bottom),
      left: Math.max(0, left),
    }
  }
  return {
    kind: "outside",
    x: (button.left + button.right) / 2 - panel.left,
    y: (button.top + button.bottom) / 2 - panel.top,
  }
}
