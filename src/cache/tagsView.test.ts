import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { getTagsView, saveTagsView } from "./tagsView"

function stubStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  })
}

afterEach(() => vi.unstubAllGlobals())

describe("tagsView", () => {
  it("defaults to all when unset", () => {
    stubStorage()
    expect(getTagsView()).toBe("all")
  })

  it("ignores an invalid value", () => {
    stubStorage({ tagsView: "recent" })
    expect(getTagsView()).toBe("all")
  })

  it("round-trips the saved view", () => {
    stubStorage()
    saveTagsView("favorites")
    expect(getTagsView()).toBe("favorites")
    saveTagsView("all")
    expect(getTagsView()).toBe("all")
  })

  it("survives storage that throws", () => {
    const fail = () => {
      throw new Error("denied")
    }
    vi.stubGlobal("localStorage", { getItem: fail, setItem: fail })
    expect(() => saveTagsView("favorites")).not.toThrow()
    expect(getTagsView()).toBe("all")
  })
})
