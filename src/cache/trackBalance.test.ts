import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test"
import { getTrackBalance, saveTrackBalance } from "./trackBalance"

let store: Map<string, string>

beforeEach(() => {
  store = new Map()
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

it("starts in the middle", () => {
  expect(getTrackBalance()).toBe(0)
})

it.each([-1, -0.35, 0, 1])("remembers %d", (balance) => {
  saveTrackBalance(balance)
  expect(getTrackBalance()).toBe(balance)
})

it.each(["left", "", "NaN", "2", "-Infinity"])("ignores the damaged value %j", (value) => {
  store.set("trackBalance", value)
  expect(getTrackBalance()).toBe(0)
})

it("works without storage", () => {
  vi.stubGlobal("localStorage", undefined)
  expect(() => saveTrackBalance(1)).not.toThrow()
  expect(getTrackBalance()).toBe(0)
})
