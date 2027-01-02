import Fuse, { type FuseResult, type IFuseOptions } from "fuse.js"
import type { Tag } from "./api/tags"
import type { FieldMatches, MatchRanges } from "./TagListItem"
import { hasPlayableTrack } from "./tracks"

export interface TagFilters {
  type: string
  parts: string
  learningTracks: boolean
}

export interface SearchLimits {
  text: number
  idPrefix: number
}

export interface TagMatches {
  tags: Tag[]
  // Total matches, including any dropped by the limits
  available: number
  matches: Map<string, FieldMatches>
}

const PURE_NUMERIC = /^\d+$/

// Priority order for the text pass: a tag only falls through to the next
// field if it didn't already match a higher-priority one.
const FUSE_FIELDS = ["title", "altTitle", "arranger", "version"] as const

const FUSE_OPTIONS: Omit<IFuseOptions<Tag>, "keys"> = {
  includeMatches: true,
  includeScore: true,
  findAllMatches: false,
  threshold: 0.3,
  minMatchCharLength: 2,
  ignoreLocation: true,
}

export function buildTagIndexes(tags: Tag[]): Fuse<Tag>[] {
  return FUSE_FIELDS.map((field) => new Fuse(tags, { ...FUSE_OPTIONS, keys: [field] }))
}

export function passesFilters(tag: Tag, filters: TagFilters): boolean {
  if (filters.type && tag.type !== filters.type) return false
  if (filters.parts && tag.parts !== filters.parts) return false
  if (filters.learningTracks && !hasPlayableTrack(tag)) return false
  return true
}

// `indexes` must be built from `source`. `query` must be non-empty and trimmed.
export function searchTags(
  source: Tag[],
  indexes: Fuse<Tag>[],
  query: string,
  filters: TagFilters,
  limits: SearchLimits,
): TagMatches {
  // ID pass (pure numeric queries only)
  let pinnedTag: Tag | undefined
  let allIdPrefixMatches: Tag[] = []
  let idPrefixMatches: Tag[] = []

  if (PURE_NUMERIC.test(query)) {
    pinnedTag = source.find((t) => t.id === query && passesFilters(t, filters))
    allIdPrefixMatches = source.filter(
      (t) => t.id.startsWith(query) && t.id !== query && passesFilters(t, filters),
    )
    idPrefixMatches = [...allIdPrefixMatches]
      .sort((a, b) => (b.downloaded ?? 0) - (a.downloaded ?? 0))
      .slice(0, limits.idPrefix)
  }

  // Text pass: search fields in priority order. A tag that matches a
  // higher-priority field is excluded from later fields, so scores never
  // combine across fields (e.g. a title match always outranks an
  // altTitle-only match, no matter how strong the altTitle match is).
  const matchedIds = new Set<string>()
  const fuseAll: FuseResult<Tag>[] = []
  for (const fuseForField of indexes) {
    const tierResults = fuseForField
      .search(query)
      .filter((r) => !matchedIds.has(r.item.id))
      .sort((a, b) => {
        const scoreDiff = (a.score ?? 0) - (b.score ?? 0)
        if (scoreDiff !== 0) return scoreDiff
        return (b.item.downloaded ?? 0) - (a.item.downloaded ?? 0)
      })
    for (const r of tierResults) matchedIds.add(r.item.id)
    fuseAll.push(...tierResults)
  }

  // Merge: pinned → ID prefix → Fuse text (deduplicated by id)
  const seen = new Set<string>()
  const tags: Tag[] = []
  const matches = new Map<string, FieldMatches>()
  const idRange: MatchRanges = [[0, query.length - 1]]

  for (const tag of [...(pinnedTag ? [pinnedTag] : []), ...idPrefixMatches]) {
    if (seen.has(tag.id)) continue
    seen.add(tag.id)
    tags.push(tag)
    matches.set(tag.id, { id: idRange })
  }

  // Exclude all allIdPrefixMatches items from Fuse results to prevent double-counting available count
  for (const tag of allIdPrefixMatches) seen.add(tag.id)

  const fuseFiltered = fuseAll.filter((r) => !seen.has(r.item.id) && passesFilters(r.item, filters))

  for (const r of fuseFiltered.slice(0, limits.text)) {
    tags.push(r.item)
    matches.set(
      r.item.id,
      Object.fromEntries(
        // oxlint-disable-next-line typescript/no-non-null-assertion -- m.key is checked truthy by filter above
        (r.matches ?? []).filter((m) => m.key).map((m) => [m.key!, m.indices as MatchRanges]),
      ),
    )
  }

  return {
    tags,
    available: (pinnedTag ? 1 : 0) + allIdPrefixMatches.length + fuseFiltered.length,
    matches,
  }
}
