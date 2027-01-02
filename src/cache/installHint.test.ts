import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { getInstallHintDismissed, saveInstallHintDismissed } from "./installHint"

function stubStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  })
}

afterEach(() => vi.unstubAllGlobals())

describe("installHint", () => {
  it("is not dismissed when unset", () => {
    stubStorage()
    expect(getInstallHintDismissed()).toBe(false)
  })

  it("treats an invalid value as not dismissed", () => {
    stubStorage({ installHintDismissed: "maybe" })
    expect(getInstallHintDismissed()).toBe(false)
  })

  it("remembers the dismissal", () => {
    stubStorage()
    saveInstallHintDismissed()
    expect(getInstallHintDismissed()).toBe(true)
  })

  it("survives storage that throws", () => {
    const fail = () => {
      throw new Error("denied")
    }
    vi.stubGlobal("localStorage", { getItem: fail, setItem: fail })
    expect(() => saveInstallHintDismissed()).not.toThrow()
    expect(getInstallHintDismissed()).toBe(false)
  })
})
