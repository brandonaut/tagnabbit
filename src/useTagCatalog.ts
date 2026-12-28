import { useEffect, useState } from "react"
import { fetchAllTags, getTagCount, type Tag } from "./api/tags"
import {
  getCachedAllTags,
  getTagCacheMeta,
  isOldFormat,
  storeAllTags,
  type TagCacheMeta,
  touchTagCache,
} from "./cache/tagDatabase"

const STALE_MS = 7 * 24 * 60 * 60 * 1000 // 7 days
const JITTER_MS = Math.random() * 24 * 60 * 60 * 1000 // 0–24h spread per session

function isCacheStale(cachedAt: string): boolean {
  return Date.now() - new Date(cachedAt).getTime() > STALE_MS + JITTER_MS
}

export interface TagCatalog {
  tags: Tag[] | null // null until loaded, and when nothing is cached
  meta: TagCacheMeta | null
  isLoading: boolean // the first read of the cache, including seeding
  isSeeding: boolean
  isCheckingForUpdates: boolean
  isDownloading: boolean
  downloadProgress: { fetched: number; total: number } | null
  downloadError: string | null
  download: () => Promise<void>
}

// The full tag list and the state of its cache. Call once, in App, so a refresh
// outlives the screen it was started from.
export function useTagCatalog(): TagCatalog {
  const [tags, setTags] = useState<Tag[] | null>(null)
  const [meta, setMeta] = useState<TagCacheMeta | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSeeding, setIsSeeding] = useState(false)
  const [isCheckingForUpdates, setIsCheckingForUpdates] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState<TagCatalog["downloadProgress"]>(null)
  const [downloadError, setDownloadError] = useState<string | null>(null)

  // Load the cached tags on mount, then check staleness in background
  useEffect(() => {
    let cancelled = false

    async function loadCached(): Promise<TagCacheMeta | null> {
      const [cachedTags, cachedMeta] = await Promise.all([getCachedAllTags(), getTagCacheMeta()])
      if (cancelled || !cachedTags || cachedTags.length === 0) return null
      setTags(cachedTags)
      setMeta(cachedMeta)
      return cachedMeta
    }

    // With no local cache, the bundled snapshot makes search available
    // immediately without the user pressing "Download all tags". It also replaces
    // a list saved by an older version, which works offline too.
    async function seed(): Promise<TagCacheMeta | null> {
      setIsSeeding(true)
      try {
        const resp = await fetch(`${import.meta.env.BASE_URL}tags-snapshot.json`)
        if (!resp.ok || cancelled) return null
        const snapshot = (await resp.json()) as { cachedAt: string; tags: Tag[] }
        if (cancelled) return null
        await storeAllTags(snapshot.tags, snapshot.cachedAt)
        return await loadCached()
      } finally {
        if (!cancelled) setIsSeeding(false)
      }
    }

    async function refreshIfStale(cachedMeta: TagCacheMeta) {
      if (!isCacheStale(cachedMeta.cachedAt)) return
      setIsCheckingForUpdates(true)
      try {
        const liveCount = await getTagCount()
        if (cancelled) return
        if (liveCount === cachedMeta.count) {
          // Catalog unchanged — just reset the staleness timer
          const newMeta = await touchTagCache()
          if (!cancelled) setMeta(newMeta)
        } else {
          // New tags available — re-download silently
          const newTags = await fetchAllTags(() => {})
          if (cancelled) return
          await storeAllTags(newTags)
          const newMeta = await getTagCacheMeta()
          if (cancelled) return
          setTags(newTags)
          setMeta(newMeta)
        }
      } catch {
        // Best-effort; user can always refresh manually
      } finally {
        if (!cancelled) setIsCheckingForUpdates(false)
      }
    }

    ;(async () => {
      let cachedMeta: TagCacheMeta | null = null
      try {
        cachedMeta = await loadCached()
        if ((!cachedMeta || isOldFormat(cachedMeta)) && !cancelled) {
          // Without the snapshot an old list stays in use, and the next start tries again
          cachedMeta = (await seed()) ?? cachedMeta
        }
      } catch {
        // Cache or snapshot unavailable — the user can still download manually
      }
      if (cancelled) return
      setIsLoading(false)
      if (cachedMeta) await refreshIfStale(cachedMeta)
    })()

    return () => {
      cancelled = true
    }
  }, [])

  async function download() {
    setIsDownloading(true)
    setDownloadError(null)
    setDownloadProgress({ fetched: 0, total: 0 })
    try {
      const newTags = await fetchAllTags((fetched, total) => {
        setDownloadProgress({ fetched, total })
      })
      await storeAllTags(newTags)
      const newMeta = await getTagCacheMeta()
      setTags(newTags)
      setMeta(newMeta)
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setIsDownloading(false)
      setDownloadProgress(null)
    }
  }

  return {
    tags,
    meta,
    isLoading,
    isSeeding,
    isCheckingForUpdates,
    isDownloading,
    downloadProgress,
    downloadError,
    download,
  }
}
