import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { getTunerMic, saveTunerMic } from "./tunerMic"

function stubStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  })
}

afterEach(() => vi.unstubAllGlobals())

describe("tunerMic", () => {
  it("defaults to off when unset", () => {
    stubStorage()
    expect(getTunerMic()).toBe(false)
  })

  it("treats an invalid value as off", () => {
    stubStorage({ tunerMic: "maybe" })
    expect(getTunerMic()).toBe(false)
  })

  it("round-trips the saved choice", () => {
    stubStorage()
    saveTunerMic(true)
    expect(getTunerMic()).toBe(true)
    saveTunerMic(false)
    expect(getTunerMic()).toBe(false)
  })

  it("survives storage that throws", () => {
    const fail = () => {
      throw new Error("denied")
    }
    vi.stubGlobal("localStorage", { getItem: fail, setItem: fail })
    expect(() => saveTunerMic(true)).not.toThrow()
    expect(getTunerMic()).toBe(false)
  })
})
