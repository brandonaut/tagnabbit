import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { goBack, navigate } from "./hashLocation"

let state: unknown
let url: string
const back = vi.fn()
const pushState = vi.fn((next: unknown, _title: string, to: URL) => {
  state = next
  url = to.href
})
const replaceState = vi.fn((next: unknown, _title: string, to: URL) => {
  state = next
  url = to.href
})

beforeEach(() => {
  state = null
  url = "https://example.com/tagnabbit/#/tag/1"
  vi.stubGlobal("history", {
    get state() {
      return state
    },
    pushState,
    replaceState,
    back,
  })
  vi.stubGlobal("location", {
    get href() {
      return url
    },
  })
  vi.stubGlobal("dispatchEvent", vi.fn())
  vi.stubGlobal("HashChangeEvent", class {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe("navigate", () => {
  it("marks a pushed entry and keeps the caller's state", () => {
    navigate("/tag/2", { state: { q: "heart" } })
    expect(state).toEqual({ q: "heart", inApp: true })
  })

  it("leaves an unmarked entry unmarked on replace", () => {
    navigate("/tags", { replace: true })
    expect(state).toBeNull()
    navigate("/tags", { replace: true, state: { q: "heart" } })
    expect(state).toEqual({ q: "heart" })
  })

  it("keeps the mark on replace, with or without new state", () => {
    state = { inApp: true }
    navigate("/tags", { replace: true, state: { q: "heart" } })
    expect(state).toEqual({ q: "heart", inApp: true })
    navigate("/tags", { replace: true })
    expect(state).toEqual({ inApp: true })
  })
})

describe("goBack", () => {
  it("goes back from a marked entry", () => {
    state = { inApp: true }
    goBack()
    expect(back).toHaveBeenCalled()
    expect(replaceState).not.toHaveBeenCalled()
  })

  it("replaces an unmarked entry with the tags screen", () => {
    goBack()
    expect(back).not.toHaveBeenCalled()
    expect(pushState).not.toHaveBeenCalled()
    expect(url).toBe("https://example.com/tagnabbit/#/tags")
  })
})
