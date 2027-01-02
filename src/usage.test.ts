import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"

const HOUR = 60 * 60 * 1000

let send: ReturnType<typeof vi.fn>
let doc: EventTarget & { visibilityState: string }

// The site code is read on load, and each copy starts with nothing sent
async function load(code = "example-test") {
  vi.stubEnv("VITE_GOATCOUNTER_CODE", code)
  vi.resetModules()
  return await import("./usage")
}

const sentEvents = () => send.mock.calls.map(([url]) => new URL(url).searchParams.get("p"))

function show(visibilityState: "visible" | "hidden") {
  doc.visibilityState = visibilityState
  doc.dispatchEvent(new Event("visibilitychange"))
}

beforeEach(() => {
  vi.useFakeTimers()
  send = vi.fn(async () => new Response())
  doc = Object.assign(new EventTarget(), { visibilityState: "visible" })
  vi.stubGlobal("fetch", send)
  vi.stubGlobal("document", doc)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe("countUse", () => {
  it("sends only the event's name", async () => {
    const { countUse, countsUsage } = await load()
    countUse("tag-viewed")
    expect(countsUsage).toBe(true)
    expect(send).toHaveBeenCalledExactlyOnceWith(
      "https://example-test.goatcounter.com/count?p=tag-viewed&e=true",
      {
        mode: "no-cors",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        keepalive: true,
      },
    )
  })

  it("sends nothing without a site code", async () => {
    const { countUse, countsUsage } = await load("")
    countUse("tag-viewed")
    expect(countsUsage).toBe(false)
    expect(send).not.toHaveBeenCalled()
  })

  it("sends each event once in 8 hours", async () => {
    const { countUse } = await load()
    countUse("tag-viewed")
    countUse("track-played")
    vi.advanceTimersByTime(8 * HOUR - 1)
    countUse("tag-viewed")
    expect(sentEvents()).toEqual(["tag-viewed", "track-played"])
    vi.advanceTimersByTime(1)
    countUse("tag-viewed")
    expect(sentEvents()).toEqual(["tag-viewed", "track-played", "tag-viewed"])
  })

  it("ignores a failed request and tries again the next time", async () => {
    const { countUse } = await load()
    send.mockRejectedValueOnce(new TypeError("Failed to fetch"))
    countUse("tag-viewed")
    await vi.advanceTimersByTimeAsync(0)
    countUse("tag-viewed")
    await vi.advanceTimersByTimeAsync(0)
    countUse("tag-viewed")
    expect(send).toHaveBeenCalledTimes(2)
  })
})

describe("startCounting", () => {
  it.each([
    [true, "open-installed"],
    [false, "open-browser"],
  ])("counts the open once, installed: %s", async (installed, event) => {
    const { startCounting } = await load()
    startCounting(() => installed)
    expect(sentEvents()).toEqual([event])
  })

  it("counts a return only after 8 hours", async () => {
    const { startCounting } = await load()
    startCounting(() => true)
    show("hidden")
    vi.advanceTimersByTime(60 * 1000)
    show("visible")
    expect(send).toHaveBeenCalledTimes(1)
    show("hidden")
    vi.advanceTimersByTime(24 * HOUR)
    expect(send).toHaveBeenCalledTimes(1)
    show("visible")
    expect(sentEvents()).toEqual(["open-installed", "open-installed"])
  })

  it("waits until a page loaded in the background is shown", async () => {
    const { startCounting } = await load()
    doc.visibilityState = "hidden"
    startCounting(() => false)
    expect(send).not.toHaveBeenCalled()
    show("visible")
    expect(sentEvents()).toEqual(["open-browser"])
  })
})
