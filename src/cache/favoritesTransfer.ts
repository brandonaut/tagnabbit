import type { Tag } from "../api/tags"
import { resolveTag } from "../resolveTag"
import { addFavorites, getFavorites } from "./favorites"

export const EXPORT_VERSION = 1
const MAX_IMPORT_IDS = 10_000
const RESOLVE_CONCURRENCY = 8

export interface FavoritesExport {
  version: number
  favorites: string[]
}

export interface ImportResult {
  imported: number
  alreadyPresent: number
  notFound: number
}

export type ParseResult = { ok: true; ids: string[] } | { ok: false; error: string }

// e.g. tagnabbit-backup-2026-12-12.json, using the local date
export function exportFilename(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `tagnabbit-backup-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`
}

export function buildExport(favorites: Record<string, Tag>): FavoritesExport {
  return { version: EXPORT_VERSION, favorites: Object.keys(favorites) }
}

// Validates an export file's text and returns its de-duplicated IDs.
// Unknown top-level keys are ignored so future exports can add data.
export function parseImport(text: string): ParseResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, error: "This file is not valid JSON." }
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { ok: false, error: "This is not a Tagnabbit export file." }
  }
  const { version, favorites } = data as Record<string, unknown>
  if (version !== EXPORT_VERSION) {
    return { ok: false, error: "This export file's version is not supported." }
  }
  if (!Array.isArray(favorites) || favorites.length > MAX_IMPORT_IDS) {
    return { ok: false, error: "This file has no valid list of favorites." }
  }
  const ids = new Set<string>()
  for (const item of favorites) {
    const isId = (typeof item === "string" && item.trim() !== "") || Number.isInteger(item)
    if (!isId) return { ok: false, error: "This file has no valid list of favorites." }
    ids.add(String(item).trim())
  }
  return { ok: true, ids: [...ids] }
}

// Merges the listed tags into favorites; never removes or replaces existing ones.
export async function importFavorites(
  ids: string[],
  onProgress?: (done: number, total: number) => void,
): Promise<ImportResult> {
  const existing = getFavorites()
  const toResolve = ids.filter((id) => !(id in existing))
  const resolved: Tag[] = []
  let done = 0
  let next = 0

  async function worker() {
    while (next < toResolve.length) {
      const id = toResolve[next++]
      const tag = await resolveTag(id).catch(() => null)
      if (tag) resolved.push(tag)
      onProgress?.(++done, toResolve.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(RESOLVE_CONCURRENCY, toResolve.length) }, worker))

  addFavorites(resolved)
  return {
    imported: resolved.length,
    alreadyPresent: ids.length - toResolve.length,
    notFound: toResolve.length - resolved.length,
  }
}

const favoritesCount = (n: number) => `${n} ${n === 1 ? "favorite" : "favorites"}`

export function exportMessage(count: number): string {
  return `Exported ${favoritesCount(count)}`
}

export function importMessage({ imported, alreadyPresent, notFound }: ImportResult): string {
  const details = [
    alreadyPresent > 0 && `${alreadyPresent} already present`,
    notFound > 0 && `${notFound} not found`,
  ].filter(Boolean)
  return `Imported ${favoritesCount(imported)}${details.length ? ` (${details.join(", ")})` : ""}`
}
