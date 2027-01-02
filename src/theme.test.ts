import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import indexHtml from "../index.html?raw"
import { applyTheme, getThemeChoice, saveThemeChoice } from "./theme"

const fail = () => {
  throw new Error("denied")
}

function stubStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  })
}

// Returns the data attributes of the stubbed <html> element
function stubDevice(device: "light" | "dark"): Record<string, string> {
  const dataset: Record<string, string> = {}
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query === `(prefers-color-scheme: ${device})`,
  }))
  vi.stubGlobal("document", { documentElement: { dataset } })
  return dataset
}

afterEach(() => vi.unstubAllGlobals())

describe("theme choice", () => {
  it("defaults to system when unset or unrecognized", () => {
    stubStorage()
    expect(getThemeChoice()).toBe("system")
    stubStorage({ theme: "sepia" })
    expect(getThemeChoice()).toBe("system")
  })

  it("round-trips each choice", () => {
    stubStorage()
    for (const choice of ["light", "dark", "system"] as const) {
      saveThemeChoice(choice)
      expect(getThemeChoice()).toBe(choice)
    }
  })

  it("survives storage that throws", () => {
    vi.stubGlobal("localStorage", { getItem: fail, setItem: fail })
    expect(() => saveThemeChoice("dark")).not.toThrow()
    expect(getThemeChoice()).toBe("system")
  })
})

// The app and the inline script in index.html must agree on every case
const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(indexHtml)?.[1] ?? ""

describe.each([
  ["theme.ts", () => applyTheme(getThemeChoice())],
  ["index.html", () => new Function(inlineScript)()],
])("applied theme in %s", (_name, apply) => {
  it.each([
    { saved: undefined, device: "light", expected: "light" },
    { saved: undefined, device: "dark", expected: "dark" },
    { saved: "system", device: "light", expected: "light" },
    { saved: "system", device: "dark", expected: "dark" },
    { saved: "sepia", device: "light", expected: "light" },
    { saved: "sepia", device: "dark", expected: "dark" },
    { saved: "light", device: "dark", expected: "light" },
    { saved: "dark", device: "light", expected: "dark" },
  ] as const)("saved $saved on a $device device is $expected", ({ saved, device, expected }) => {
    stubStorage(saved ? { theme: saved } : {})
    const dataset = stubDevice(device)
    apply()
    expect(dataset.theme).toBe(expected)
  })

  it.each(["light", "dark"] as const)("follows a %s device when storage throws", (device) => {
    vi.stubGlobal("localStorage", { getItem: fail, setItem: fail })
    const dataset = stubDevice(device)
    apply()
    expect(dataset.theme).toBe(device)
  })
})
