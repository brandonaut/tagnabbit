import { describe, expect, it } from "vite-plus/test"
import { panelOrigin } from "./panelOrigin"

const panel = { left: 100, top: 200, right: 358, bottom: 497 }

describe("panelOrigin", () => {
  it("gives the distances to the panel's edges for a button inside it", () => {
    const button = { left: 240, top: 430, right: 344, bottom: 482 }
    expect(panelOrigin(button, panel)).toEqual({
      kind: "inside",
      top: 230,
      right: 14,
      bottom: 15,
      left: 140,
    })
  })

  it("treats a button a few pixels past the edge as inside", () => {
    const button = { left: 308, top: 445, right: 360, bottom: 497 }
    expect(panelOrigin(button, panel)).toMatchObject({ kind: "inside", right: 0, bottom: 0 })
  })

  it("gives the button's center for a button outside the panel", () => {
    const button = { left: 300, top: 600, right: 348, bottom: 644 }
    expect(panelOrigin(button, panel)).toEqual({ kind: "outside", x: 224, y: 422 })
  })

  it("treats a button that is only partly over the panel as outside", () => {
    const button = { left: 60, top: 430, right: 112, bottom: 482 }
    expect(panelOrigin(button, panel)).toEqual({ kind: "outside", x: -14, y: 256 })
  })
})
