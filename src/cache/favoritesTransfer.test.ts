import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import type { Tag } from "../api/tags"

vi.mock("../resolveTag", () => ({ resolveTag: vi.fn() }))

import { resolveTag } from "../resolveTag"
import {
  buildExport,
  exportFilename,
  exportMessage,
  importFavorites,
  importMessage,
  parseImport,
} from "./favoritesTransfer"

const tag = (id: string) => ({ id, title: `Tag ${id}` }) as Tag

function stubStorage(initial: Record<string, Tag> = {}) {
  const data = new Map<string, string>()
  if (Object.keys(initial).length) data.set("favorites", JSON.stringify(initial))
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  })
  return () => JSON.parse(data.get("favorites") ?? "{}") as Record<string, Tag>
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

describe("exportFilename", () => {
  it("includes the zero-padded local date", () => {
    expect(exportFilename(new Date(2026, 0, 5))).toBe("tagnabbit-backup-2026-01-05.json")
    expect(exportFilename(new Date(2026, 11, 12))).toBe("tagnabbit-backup-2026-12-12.json")
  })
})

describe("buildExport", () => {
  it("lists only the IDs", () => {
    expect(buildExport({ "12": tag("12"), "345": tag("345") })).toEqual({
      version: 1,
      favorites: ["12", "345"],
    })
  })

  it("handles no favorites", () => {
    expect(buildExport({})).toEqual({ version: 1, favorites: [] })
  })
})

describe("parseImport", () => {
  it("accepts a valid file and ignores unknown keys", () => {
    const text = JSON.stringify({ version: 1, favorites: ["12", 345], playlist: ["x"] })
    expect(parseImport(text)).toEqual({ ok: true, ids: ["12", "345"] })
  })

  it("accepts an empty list", () => {
    expect(parseImport('{"version":1,"favorites":[]}')).toEqual({ ok: true, ids: [] })
  })

  it("de-duplicates IDs", () => {
    expect(parseImport('{"version":1,"favorites":["1","1",1]}')).toEqual({ ok: true, ids: ["1"] })
  })

  it.each([
    ["bad JSON", "not json"],
    ["an array", "[]"],
    ["null", "null"],
    ["a missing list", '{"version":1}'],
    ["a non-array list", '{"version":1,"favorites":"12"}'],
    ["non-ID items", '{"version":1,"favorites":[{}]}'],
    ["empty IDs", '{"version":1,"favorites":[""]}'],
    ["an unsupported version", '{"version":2,"favorites":[]}'],
    ["a missing version", '{"favorites":[]}'],
  ])("rejects %s", (_name, text) => {
    expect(parseImport(text).ok).toBe(false)
  })
})

describe("importFavorites", () => {
  beforeEach(() => {
    vi.mocked(resolveTag).mockImplementation(async (id) => (id.startsWith("x") ? null : tag(id)))
  })

  it("merges into existing favorites and reports a mixed result", async () => {
    const read = stubStorage({ "7": tag("7"), "1": tag("1") })
    const result = await importFavorites(["1", "2", "3", "x4", "x5"])
    expect(result).toEqual({ imported: 2, alreadyPresent: 1, notFound: 2 })
    expect(Object.keys(read()).sort()).toEqual(["1", "2", "3", "7"])
    expect(resolveTag).not.toHaveBeenCalledWith("1")
  })

  it("leaves favorites unchanged when all are already present", async () => {
    const read = stubStorage({ "1": tag("1") })
    const result = await importFavorites(["1"])
    expect(result).toEqual({ imported: 0, alreadyPresent: 1, notFound: 0 })
    expect(Object.keys(read())).toEqual(["1"])
  })

  it("counts a throwing resolver as not found and keeps going", async () => {
    const read = stubStorage()
    vi.mocked(resolveTag).mockImplementation(async (id) => {
      if (id === "2") throw new Error("offline")
      return tag(id)
    })
    const result = await importFavorites(["1", "2", "3"])
    expect(result).toEqual({ imported: 2, alreadyPresent: 0, notFound: 1 })
    expect(Object.keys(read()).sort()).toEqual(["1", "3"])
  })

  it("reports progress", async () => {
    stubStorage()
    const onProgress = vi.fn()
    await importFavorites(["1", "2"], onProgress)
    expect(onProgress).toHaveBeenLastCalledWith(2, 2)
  })
})

describe("toast messages", () => {
  it("counts exported favorites", () => {
    expect(exportMessage(0)).toBe("Exported 0 favorites")
    expect(exportMessage(1)).toBe("Exported 1 favorite")
    expect(exportMessage(2)).toBe("Exported 2 favorites")
  })

  it("summarizes an import, leaving out zero details", () => {
    expect(importMessage({ imported: 3, alreadyPresent: 1, notFound: 2 })).toBe(
      "Imported 3 favorites (1 already present, 2 not found)",
    )
    expect(importMessage({ imported: 1, alreadyPresent: 0, notFound: 0 })).toBe(
      "Imported 1 favorite",
    )
    expect(importMessage({ imported: 0, alreadyPresent: 2, notFound: 0 })).toBe(
      "Imported 0 favorites (2 already present)",
    )
  })
})
