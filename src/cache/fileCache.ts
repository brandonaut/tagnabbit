import { proxyUrl } from "../proxyUrl"

interface LRUEntry {
  url: string
  size: number
  cachedAt: string
}

interface Options {
  // Name in Cache Storage
  cacheName: string
  // localStorage key of the list of stored files, most recently used first
  lruKey: string
  maxBytes: number
  // Returns a check for files that must never be evicted
  getIsFavorite: () => (url: string) => boolean
}

export interface FileCache {
  /** The stored file, marked as just used, or null. */
  read: (url: string) => Promise<Blob | null>
  /** Stores a file, evicting others if needed. Never fails, as storage is best-effort. */
  store: (url: string, blob: Blob) => Promise<void>
}

/** Downloads a file, and throws if the server doesn't return one. */
export async function fetchFile(url: string, signal?: AbortSignal): Promise<Blob> {
  const response = await fetch(proxyUrl(url), { signal })
  if (!response.ok) throw new Error(`Download failed: ${response.status}`)
  return response.blob()
}

/** Keeps downloaded files for offline use, up to a size limit. */
export function createFileCache({
  cacheName,
  lruKey,
  maxBytes,
  getIsFavorite,
}: Options): FileCache {
  // Runs one operation at a time, so none works with an outdated list
  let queue: Promise<unknown> = Promise.resolve()

  function enqueue<T>(run: (cache: Cache) => Promise<T>, fallback: T): Promise<T> {
    // Cache Storage requires a secure context and isn't available everywhere
    // (e.g. some mobile browsers)
    if (typeof caches === "undefined") return Promise.resolve(fallback)
    const result = queue.then(async () => run(await caches.open(cacheName))).catch(() => fallback)
    queue = result
    return result
  }

  function getLRU(): LRUEntry[] {
    try {
      const raw = JSON.parse(localStorage.getItem(lruKey) ?? "[]")
      // Migrate from old string[] format — clear tracking and start fresh.
      // Orphaned Cache API entries are harmless; they'll be re-tracked on next access.
      if (raw.length > 0 && typeof raw[0] === "string") return []
      return raw as LRUEntry[]
    } catch {
      return []
    }
  }

  function saveLRU(entries: LRUEntry[]): void {
    try {
      localStorage.setItem(lruKey, JSON.stringify(entries))
    } catch {
      // An untracked file still works
    }
  }

  return {
    read: (url) =>
      enqueue<Blob | null>(async (cache) => {
        const cached = await cache.match(url)
        if (!cached) return null
        const blob = await cached.blob()
        const lru = getLRU()
        const cachedAt = lru.find((e) => e.url === url)?.cachedAt ?? new Date().toISOString()
        saveLRU([{ url, size: blob.size, cachedAt }, ...lru.filter((e) => e.url !== url)])
        return blob
      }, null),

    store: (url, blob) =>
      enqueue<void>(async (cache) => {
        const isFavorite = getIsFavorite()
        const lru = getLRU().filter((e) => e.url !== url)
        // Evict least-recently-used entries until there's room, but never favorites
        let total = lru.reduce((sum, e) => sum + e.size, blob.size)
        const evicted = new Set<string>()
        for (let i = lru.length - 1; i >= 0 && total > maxBytes; i--) {
          if (isFavorite(lru[i].url)) continue
          evicted.add(lru[i].url)
          total -= lru[i].size
        }
        // When favorites take up all the space, only another favorite may exceed the limit
        if (total > maxBytes && !isFavorite(url)) return
        for (const old of evicted) await cache.delete(old)
        const kept = lru.filter((e) => !evicted.has(e.url))
        saveLRU(kept)
        await cache.put(url, new Response(blob, { headers: { "Content-Type": blob.type } }))
        saveLRU([{ url, size: blob.size, cachedAt: new Date().toISOString() }, ...kept])
      }, undefined),
  }
}
