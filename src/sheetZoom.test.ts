import { describe, expect, it } from "vite-plus/test"
import {
  canvasSizes,
  clampZoom,
  MAX_CANVAS_PIXELS,
  MAX_TOTAL_PIXELS,
  type SheetLayout,
  SPACE_BELOW_SHEET,
  sheetTop,
  zoomView,
} from "./sheetZoom"

const tall: SheetLayout = {
  viewWidth: 400,
  viewHeight: 800,
  spaceAbove: 0,
  areaHeight: 800,
  spaceBelow: SPACE_BELOW_SHEET,
  spaceRight: 0,
  fitHeight: 1000,
}
const short: SheetLayout = { ...tall, fitHeight: 200 }
const start = { zoom: 1, scrollLeft: 0, scrollTop: 0 }

describe("clampZoom", () => {
  it("keeps zoom between 1x and 4x", () => {
    expect(clampZoom(0.5)).toBe(1)
    expect(clampZoom(2.5)).toBe(2.5)
    expect(clampZoom(9)).toBe(4)
  })
})

describe("zoomView", () => {
  it("keeps the point under the fingers in place", () => {
    const view = zoomView(tall, start, 2, { x: 200, y: 400 })
    expect(view).toEqual({ zoom: 2, scrollLeft: 200, scrollTop: 400 })
  })

  it("follows fingers that move while zooming", () => {
    const view = zoomView(tall, start, 2, { x: 200, y: 400 }, { x: 150, y: 420 })
    expect(view).toEqual({ zoom: 2, scrollLeft: 250, scrollTop: 380 })
  })

  it("returns to the start when zooming back out around the same point", () => {
    const point = { x: 130, y: 310 }
    const back = zoomView(tall, zoomView(tall, start, 3, point), 1, point)
    expect(back.scrollLeft).toBeCloseTo(0)
    expect(back.scrollTop).toBeCloseTo(0)
  })

  it("stops at the edges of the sheet", () => {
    expect(zoomView(tall, start, 2, { x: 0, y: 0 })).toEqual({
      zoom: 2,
      scrollLeft: 0,
      scrollTop: 0,
    })
    const corner = { x: 400, y: 800 }
    const atEnd = { zoom: 2, scrollLeft: 400, scrollTop: 1200 + SPACE_BELOW_SHEET }
    expect(zoomView(tall, atEnd, 1, corner, { x: 0, y: 0 })).toEqual({
      zoom: 1,
      scrollLeft: 0,
      scrollTop: 200 + SPACE_BELOW_SHEET,
    })
  })

  it("anchors at the zoom limit when pinching past it", () => {
    const view = zoomView(tall, start, 10, { x: 200, y: 400 })
    expect(view).toEqual({ zoom: 4, scrollLeft: 600, scrollTop: 1200 })
  })

  it("accounts for the centering of a short sheet", () => {
    expect(sheetTop(short, 1)).toBe(300)
    expect(sheetTop(short, 4)).toBe(0)
    // The middle of the sheet is the middle of the screen, so nothing has to scroll
    expect(zoomView(short, start, 2, { x: 200, y: 400 }).scrollTop).toBe(0)
    // At 4x the sheet fills the screen and its top left corner can't stay where it was
    expect(zoomView(short, start, 4, { x: 0, y: 300 }).scrollTop).toBe(0)
    expect(zoomView(short, start, 4, { x: 0, y: 500 }).scrollTop).toBe(SPACE_BELOW_SHEET)
  })

  it("keeps the space for the header above the sheet at any zoom", () => {
    const layout = { ...tall, spaceAbove: 70 }
    expect(sheetTop(layout, 1)).toBe(70)
    expect(sheetTop(layout, 4)).toBe(70)
    // Centering alone would leave only 50 above this one
    expect(sheetTop({ ...layout, fitHeight: 700 }, 1)).toBe(70)
    expect(sheetTop({ ...layout, fitHeight: 200 }, 1)).toBe(300)
    // The point at 400 is 330 down the sheet, so 660 at 2x
    expect(zoomView(layout, start, 2, { x: 200, y: 400 }).scrollTop).toBe(330)
    const end = zoomView(layout, start, 2, { x: 0, y: 800 }, { x: 0, y: -900 })
    expect(end.scrollTop).toBe(70 + 2000 + SPACE_BELOW_SHEET - 800)
  })

  it("can scroll into the space beside an open pitch pipe at any zoom", () => {
    const farEnd = { x: -9000, y: -9000 }
    for (const zoom of [1, 4]) {
      const closed = zoomView(tall, start, zoom, { x: 0, y: 0 }, farEnd)
      const below = zoomView({ ...tall, spaceBelow: 300 }, start, zoom, { x: 0, y: 0 }, farEnd)
      const beside = zoomView({ ...tall, spaceRight: 280 }, start, zoom, { x: 0, y: 0 }, farEnd)
      expect(closed.scrollLeft).toBe(400 * (zoom - 1))
      expect(closed.scrollTop).toBe(1000 * zoom + SPACE_BELOW_SHEET - 800)
      expect(below).toEqual({ ...closed, scrollTop: 1000 * zoom + 300 - 800 })
      expect(beside).toEqual({ ...closed, scrollLeft: closed.scrollLeft + 280 })
    }
  })
})

describe("space for the tag player", () => {
  const PLAYER = 250
  const layout = { ...tall, spaceBelow: SPACE_BELOW_SHEET + PLAYER }

  it.each([1, 4])("brings the end of the sheet above an open player at %ix", (zoom) => {
    const end = zoomView(layout, start, zoom, { x: 0, y: 0 }, { x: 0, y: -9000 })
    const sheetEnd = sheetTop(layout, zoom) + layout.fitHeight * zoom - end.scrollTop
    expect(sheetEnd).toBe(layout.viewHeight - PLAYER - SPACE_BELOW_SHEET)
  })

  it.each([1, 4])("stays there after a pinch that ends at %ix", (zoom) => {
    const end = zoomView(layout, start, zoom, { x: 0, y: 0 }, { x: 0, y: -9000 })
    expect(zoomView(layout, end, zoom, { x: 200, y: 300 })).toEqual(end)
  })
})

describe("canvasSizes", () => {
  it("uses the full pixel ratio when there is room", () => {
    expect(canvasSizes([{ width: 780, height: 1000 }], 3)).toEqual([{ width: 2340, height: 3000 }])
  })

  it("limits a single canvas and keeps its shape", () => {
    const [size] = canvasSizes([{ width: 1560, height: 2000 }], 3)
    expect(size.width * size.height).toBeLessThanOrEqual(MAX_CANVAS_PIXELS)
    expect(size.width * size.height).toBeGreaterThan(MAX_CANVAS_PIXELS * 0.99)
    expect(size.width / size.height).toBeCloseTo(0.78, 2)
  })

  it("limits all canvases together", () => {
    for (const count of [2, 3, 7]) {
      const sizes = canvasSizes(Array(count).fill({ width: 1560, height: 2000 }), 3)
      const total = sizes.reduce((sum, s) => sum + s.width * s.height, 0)
      expect(total).toBeLessThanOrEqual(MAX_TOTAL_PIXELS)
    }
  })
})
