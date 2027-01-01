export const MIN_ZOOM = 1
export const MAX_ZOOM = 4

// Space below the sheet, so its end can be scrolled clear of the pitch pipe and tag player buttons.
// The safe area and the height of an open tag player come on top.
export const SPACE_BELOW_SHEET = 80

// iOS Safari draws nothing on a canvas above 16,777,216 pixels
export const MAX_CANVAS_PIXELS = 16_000_000
// Shared by all pages that are drawn sharper than fit-to-width at the same time
export const MAX_TOTAL_PIXELS = 24_000_000

export interface Point {
  x: number
  y: number
}

/** Sizes of the scroll area and the sheet in it, in CSS pixels. */
export interface SheetLayout {
  // Visible size of the scroll area, without its scrollbars
  viewWidth: number
  viewHeight: number
  // Space kept free above the sheet, so its top can be scrolled clear of the header
  spaceAbove: number
  // Height a shorter sheet is centered in
  areaHeight: number
  // Space after the sheet that can be scrolled into view, so the tag player and an
  // open pitch pipe don't cover its end
  spaceBelow: number
  spaceRight: number
  // Height of the sheet at 1x, where it is as wide as the view
  fitHeight: number
}

export interface SheetView {
  zoom: number
  scrollLeft: number
  scrollTop: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function clampZoom(zoom: number): number {
  return clamp(zoom, MIN_ZOOM, MAX_ZOOM)
}

/** Distance from the top of the scrolled content to the sheet, which is centered when short. */
export function sheetTop(layout: SheetLayout, zoom: number): number {
  return Math.max(layout.spaceAbove, (layout.areaHeight - layout.fitHeight * zoom) / 2)
}

/**
 * The view at a new zoom that puts the part of the sheet that was at `from` at `to`, as far as
 * the sheet's edges allow. Both points are relative to the top left of the scroll area.
 */
export function zoomView(
  layout: SheetLayout,
  view: SheetView,
  zoom: number,
  from: Point,
  to: Point = from,
): SheetView {
  const next = clampZoom(zoom)
  const ratio = next / view.zoom
  const left = (view.scrollLeft + from.x) * ratio - to.x
  const top =
    (view.scrollTop + from.y - sheetTop(layout, view.zoom)) * ratio + sheetTop(layout, next) - to.y
  const sheetBottom = sheetTop(layout, next) + layout.fitHeight * next
  const contentHeight = Math.max(layout.areaHeight, sheetBottom) + layout.spaceBelow
  return {
    zoom: next,
    scrollLeft: clamp(left, 0, layout.viewWidth * (next - 1) + layout.spaceRight),
    scrollTop: clamp(top, 0, Math.max(0, contentHeight - layout.viewHeight)),
  }
}

/** Canvas sizes for pages shown at the given CSS sizes, reduced to stay within the pixel limits. */
export function canvasSizes(
  pages: { width: number; height: number }[],
  pixelRatio: number,
): { width: number; height: number }[] {
  const limit = Math.min(MAX_CANVAS_PIXELS, MAX_TOTAL_PIXELS / pages.length)
  return pages.map(({ width, height }) => {
    const scale = Math.min(pixelRatio, Math.sqrt(limit / (width * height)))
    return { width: Math.floor(width * scale), height: Math.floor(height * scale) }
  })
}
