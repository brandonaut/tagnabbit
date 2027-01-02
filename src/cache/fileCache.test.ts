import { beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { createFileCache } from "./fileCache"

let files: Map<string, Response>
let stored: Map<string, string>

beforeEach(() => {
  files = new Map()
  stored = new Map()
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  })
  vi.stubGlobal("caches", {
    open: async () => ({
      match: async (url: string) => files.get(url)?.clone(),
      put: async (url: string, response: Response) => files.set(url, response),
      delete: async (url: string) => files.delete(url),
    }),
  })
})

function create(favorites: string[] = []) {
  return createFileCache({
    cacheName: "test",
    lruKey: "test-lru",
    maxBytes: 100,
    getIsFavorite: () => (url) => favorites.includes(url),
  })
}

const file = (size: number) => new Blob(["x".repeat(size)], { type: "audio/mpeg" })
const names = () => [...files.keys()].sort()
const tracked = () => JSON.parse(stored.get("test-lru") ?? "[]").map((e: { url: string }) => e.url)

describe("file cache", () => {
  it("returns a stored file with its type", async () => {
    const cache = create()
    expect(await cache.read("a")).toBeNull()
    await cache.store("a", file(10))
    const blob = await cache.read("a")
    expect([blob?.size, blob?.type]).toEqual([10, "audio/mpeg"])
  })

  it("evicts the least recently used files until the new one fits", async () => {
    const cache = create()
    for (const url of ["a", "b", "c"]) await cache.store(url, file(30))
    await cache.read("a")
    await cache.store("d", file(60))
    expect(names()).toEqual(["a", "d"])
    expect(tracked()).toEqual(["d", "a"])
  })

  it("never evicts favorites", async () => {
    const cache = create(["a"])
    for (const url of ["a", "b", "c"]) await cache.store(url, file(30))
    await cache.store("d", file(40))
    expect(names()).toEqual(["a", "c", "d"])
  })

  it("evicts nothing for a file that can't fit", async () => {
    const cache = create(["a"])
    await cache.store("a", file(60))
    await cache.store("b", file(20))
    await cache.store("big", file(50))
    expect(names()).toEqual(["a", "b"])
  })

  it("keeps every file when several are stored at once", async () => {
    const cache = create()
    await Promise.all(["a", "b", "c"].map((url) => cache.store(url, file(30))))
    expect(names()).toEqual(["a", "b", "c"])
    expect(tracked()).toEqual(["c", "b", "a"])
  })

  it("does nothing without Cache Storage", async () => {
    vi.stubGlobal("caches", undefined)
    const cache = create()
    await cache.store("a", file(10))
    expect(await cache.read("a")).toBeNull()
  })

  it("survives storage that fails", async () => {
    vi.stubGlobal("caches", { open: () => Promise.reject(new Error("denied")) })
    const cache = create()
    await expect(cache.store("a", file(10))).resolves.toBeUndefined()
    expect(await cache.read("a")).toBeNull()
  })

  it("starts over from the old list of plain URLs", async () => {
    stored.set("test-lru", JSON.stringify(["old"]))
    files.set("old", new Response(file(10)))
    const cache = create()
    expect((await cache.read("old"))?.size).toBe(10)
    expect(tracked()).toEqual(["old"])
  })
})
