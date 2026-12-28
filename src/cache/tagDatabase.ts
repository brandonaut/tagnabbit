import type { Tag } from "../api/tags"

const DB_NAME = "tagnabbit"
const DB_VERSION = 1
const STORE_NAME = "tagstore"

// Raise this when tags gain fields that lists saved by older versions lack
const CATALOG_FORMAT = 2

export interface TagCacheMeta {
  // Missing on lists saved before formats were counted
  format?: number
  count: number
  cachedAt: string
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function dbGet<T>(db: IDBDatabase, key: string): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(key)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function dbPutAll(db: IDBDatabase, entries: [string, unknown][]): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    const store = tx.objectStore(STORE_NAME)
    for (const [key, value] of entries) store.put(value, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function getCachedAllTags(): Promise<Tag[] | null> {
  const db = await openDB()
  return (await dbGet<Tag[]>(db, "tags")) ?? null
}

export async function getCachedTagById(id: string): Promise<Tag | null> {
  const tags = await getCachedAllTags()
  return tags?.find((tag) => tag.id === id) ?? null
}

// Tags fetched individually via a deep link, kept separate from the
// full-catalog "tags" key so a single ad-hoc tag never looks like a
// downloaded catalog to useTagCatalog's bootstrap/staleness logic.
export async function getAdhocTag(id: string): Promise<Tag | null> {
  const db = await openDB()
  const adhocTags = await dbGet<Record<string, Tag>>(db, "adhocTags")
  return adhocTags?.[id] ?? null
}

export async function storeAdhocTag(tag: Tag): Promise<void> {
  const db = await openDB()
  const adhocTags = (await dbGet<Record<string, Tag>>(db, "adhocTags")) ?? {}
  adhocTags[tag.id] = tag
  await dbPutAll(db, [["adhocTags", adhocTags]])
}

export async function storeAllTags(tags: Tag[], cachedAt?: string): Promise<void> {
  const db = await openDB()
  const meta: TagCacheMeta = {
    format: CATALOG_FORMAT,
    count: tags.length,
    cachedAt: cachedAt ?? new Date().toISOString(),
  }
  await dbPutAll(db, [
    ["tags", tags],
    ["meta", meta],
  ])
}

export async function getTagCacheMeta(): Promise<TagCacheMeta | null> {
  const db = await openDB()
  return (await dbGet<TagCacheMeta>(db, "meta")) ?? null
}

/** Whether the saved list comes from an older version, and so lacks some fields. */
export function isOldFormat(meta: TagCacheMeta): boolean {
  return meta.format !== CATALOG_FORMAT
}

// Update cachedAt without re-downloading tags (used after a successful count-match check)
export async function touchTagCache(): Promise<TagCacheMeta | null> {
  const db = await openDB()
  const existing = await dbGet<TagCacheMeta>(db, "meta")
  if (!existing) return null
  const meta: TagCacheMeta = { ...existing, cachedAt: new Date().toISOString() }
  await dbPutAll(db, [["meta", meta]])
  return meta
}
