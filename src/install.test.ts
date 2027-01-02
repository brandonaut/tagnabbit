import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"

const IPHONE_SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1"
const IPHONE_CHROME =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1"
const IPHONE_IN_APP =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148"
const MAC_SAFARI =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"
const FIREFOX = "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0"
const ANDROID_CHROME =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"

const device = (userAgent: string, platform = "", maxTouchPoints = 0) => ({
  userAgent,
  platform,
  maxTouchPoints,
})

let win: EventTarget & { navigator: unknown; matchMedia: () => unknown }
let displayMode: EventTarget & { matches: boolean }

// The module listens as soon as it loads, so each test loads a fresh copy
async function load() {
  vi.resetModules()
  return await import("./install")
}

function sendPrompt(outcome: "accepted" | "dismissed", prompt = vi.fn(async () => {})) {
  const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
    prompt,
    userChoice: Promise.resolve({ outcome }),
  })
  win.dispatchEvent(event)
  return event
}

beforeEach(() => {
  displayMode = Object.assign(new EventTarget(), { matches: false })
  win = Object.assign(new EventTarget(), {
    navigator: device(ANDROID_CHROME, "Linux armv81", 5),
    matchMedia: () => displayMode,
  })
  vi.stubGlobal("window", win)
})

afterEach(() => vi.unstubAllGlobals())

describe("detectInstall", () => {
  it.each([
    ["iPhone Safari", device(IPHONE_SAFARI, "iPhone", 5), "ios"],
    ["iPhone Chrome", device(IPHONE_CHROME, "iPhone", 5), "ios"],
    ["an iPad that reports as a Mac", device(MAC_SAFARI, "MacIntel", 5), "ios"],
    ["a real Mac", device(MAC_SAFARI, "MacIntel", 0), null],
    ["an iPhone in-app browser", device(IPHONE_IN_APP, "iPhone", 5), null],
    ["Firefox", device(FIREFOX, "Linux x86_64", 0), null],
  ])("%s without a prompt", async (_name, dev, expected) => {
    const { detectInstall } = await load()
    expect(detectInstall(dev, false, false)).toBe(expected)
    expect(detectInstall(dev, true, false)).toBe(null)
  })

  it("offers nothing in the installed app, even with a prompt", async () => {
    const { detectInstall } = await load()
    expect(detectInstall(device(ANDROID_CHROME), true, true)).toBe(null)
  })
})

describe("install prompt", () => {
  it("is offered once the browser sends the event", async () => {
    const { getInstallKind } = await load()
    expect(getInstallKind()).toBe(null)
    const event = sendPrompt("accepted")
    expect(getInstallKind()).toBe("prompt")
    expect(event.defaultPrevented).toBe(true)
  })

  it.each([
    ["accepted", false],
    ["dismissed", true],
  ] as const)("is used up when %s", async (outcome, cancelled) => {
    const { getInstallKind, promptInstall } = await load()
    const event = sendPrompt(outcome)
    expect(await promptInstall()).toBe(cancelled)
    expect(event.prompt).toHaveBeenCalledOnce()
    expect(getInstallKind()).toBe(null)
    expect(await promptInstall()).toBe(false)
    expect(event.prompt).toHaveBeenCalledOnce()
  })

  it("is offered again after a second event", async () => {
    const { getInstallKind, promptInstall } = await load()
    sendPrompt("dismissed")
    await promptInstall()
    sendPrompt("accepted")
    expect(getInstallKind()).toBe("prompt")
  })

  it("doesn't count a prompt that fails to open as cancelled", async () => {
    const { promptInstall } = await load()
    sendPrompt(
      "dismissed",
      vi.fn(async () => {
        throw new Error("not allowed")
      }),
    )
    expect(await promptInstall()).toBe(false)
  })

  it("is withdrawn when the app is installed another way", async () => {
    const { getInstallKind } = await load()
    sendPrompt("accepted")
    win.dispatchEvent(new Event("appinstalled"))
    expect(getInstallKind()).toBe(null)
  })
})

describe("installed app", () => {
  it("offers nothing on Android or a computer", async () => {
    displayMode.matches = true
    const { getInstallKind, isStandalone } = await load()
    sendPrompt("accepted")
    expect(getInstallKind()).toBe(null)
    expect(isStandalone()).toBe(true)
  })

  it("offers nothing on an iPhone that only sets navigator.standalone", async () => {
    win.navigator = { ...device(IPHONE_SAFARI, "iPhone", 5), standalone: true }
    const { getInstallKind, isStandalone } = await load()
    expect(getInstallKind()).toBe(null)
    expect(isStandalone()).toBe(true)
  })

  it("is told apart from a browser tab", async () => {
    const { isStandalone } = await load()
    expect(isStandalone()).toBe(false)
  })
})

describe("hasHomeScreen", () => {
  it.each([
    ["iPhone", device(IPHONE_SAFARI, "iPhone", 5), true],
    ["iPad", device(MAC_SAFARI, "MacIntel", 5), true],
    ["Android", device(ANDROID_CHROME), true],
    ["Mac", device(MAC_SAFARI, "MacIntel", 0), false],
    ["Linux", device(FIREFOX), false],
  ])("%s", async (_name, dev, expected) => {
    const { hasHomeScreen } = await load()
    expect(hasHomeScreen(dev)).toBe(expected)
  })
})
