import { Dices, Search } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useLocation, useSearchParams } from "wouter"
import AppTitle from "./AppTitle"
import type { Tag } from "./api/tags"
import { getTagsView, isTagsView, saveTagsView, type TagsView } from "./cache/tagsView"
import { buildTagIndexes, passesFilters, searchTags } from "./searchTags"
import { TagListItem } from "./TagListItem"
import { fillInTracks } from "./tracks"
import type { TagCatalog } from "./useTagCatalog"

const FUSE_LIMIT = 100
const ID_PREFIX_LIMIT = 20
const SURPRISE_COUNT = 7

const VIEWS = [
  { view: "all", label: "All" },
  { view: "favorites", label: "Favorites" },
] as const

// Favorites are all listed; the limits only keep catalog searches manageable.
const NO_LIMITS = { text: Number.POSITIVE_INFINITY, idPrefix: Number.POSITIVE_INFINITY }

interface Sample {
  tagIds: string[]
  available: number
}

// The Surprise Me sample, stashed on the /tags history entry so it survives
// visiting a tag and coming back. Everything else is rebuilt from the URL; the
// random sample can't be.
interface SampleSnapshot extends Sample {
  view: TagsView
  q: string
  type: string
  parts: string
  // Missing in entries stashed by older versions
  learningTracks?: boolean
}

function isSampleSnapshot(value: unknown): value is SampleSnapshot {
  return (
    !!value &&
    typeof value === "object" &&
    typeof (value as SampleSnapshot).q === "string" &&
    Array.isArray((value as SampleSnapshot).tagIds)
  )
}

interface Props {
  favorites: Record<string, Tag>
  catalog: TagCatalog
}

export default function TagsPage({ favorites, catalog }: Props) {
  const { tags: localTags, isSeeding, isDownloading, downloadProgress } = catalog
  const [, navigate] = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [view, setView] = useState<TagsView>(() => {
    const param = searchParams.get("view")
    return isTagsView(param) ? param : getTagsView()
  })
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "")
  const [debouncedQuery, setDebouncedQuery] = useState(query)
  const [filters, setFilters] = useState(() => ({
    type: searchParams.get("type") ?? "",
    parts: searchParams.get("parts") ?? "",
    learningTracks: searchParams.get("tracks") === "1",
  }))
  const [sample, setSample] = useState<Sample | null>(() => {
    const snapshot = isSampleSnapshot(history.state) ? history.state : null
    if (
      snapshot &&
      snapshot.view === view &&
      snapshot.q === (searchParams.get("q") ?? "") &&
      snapshot.type === (searchParams.get("type") ?? "") &&
      snapshot.parts === (searchParams.get("parts") ?? "") &&
      !!snapshot.learningTracks === filters.learningTracks
    ) {
      return { tagIds: snapshot.tagIds, available: snapshot.available }
    }
    return null
  })

  const favoriteTags = useMemo(
    () => fillInTracks(Object.values(favorites), localTags),
    [favorites, localTags],
  )
  // The tags the selected view searches; null until the catalog has loaded
  const source = view === "favorites" ? favoriteTags : localTags

  // Both views offer the same filter choices. The selected value is included so
  // it still shows before the catalog has loaded.
  const typeOptions = useMemo(
    () =>
      [
        ...new Set(
          [...(localTags ?? []), ...favoriteTags]
            .map((t) => t.type)
            .concat(filters.type)
            .filter(Boolean),
        ),
      ].sort(),
    [localTags, favoriteTags, filters.type],
  )

  const partsOptions = useMemo(
    () =>
      [
        ...new Set(
          [...(localTags ?? []), ...favoriteTags]
            .map((t) => t.parts)
            .concat(filters.parts)
            .filter(Boolean),
        ),
      ].sort((a, b) => +a - +b),
    [localTags, favoriteTags, filters.parts],
  )

  const catalogIndexes = useMemo(() => (localTags ? buildTagIndexes(localTags) : null), [localTags])
  const favoriteIndexes = useMemo(() => buildTagIndexes(favoriteTags), [favoriteTags])

  // Debounce the query so Fuse doesn't run on every keystroke
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query), 150)
    return () => clearTimeout(id)
  }, [query])

  // Reflect the view, debounced query and filters in the URL so the screen is
  // shareable/refresh-safe (`replace: true` avoids a history entry per
  // keystroke or toggle), and stash the sample as history state in the same
  // call — a second replaceState would wipe out whatever the first one set.
  useEffect(() => {
    const next = new URLSearchParams({ view })
    if (debouncedQuery) next.set("q", debouncedQuery)
    if (filters.type) next.set("type", filters.type)
    if (filters.parts) next.set("parts", filters.parts)
    if (filters.learningTracks) next.set("tracks", "1")
    const snapshot: SampleSnapshot | undefined = sample
      ? { ...sample, view, q: debouncedQuery, ...filters }
      : undefined
    setSearchParams(next, { replace: true, state: snapshot })
  }, [view, debouncedQuery, filters, sample, setSearchParams])

  const searched = useMemo(() => {
    if (!source) return null
    const q = debouncedQuery.trim()
    if (q) {
      const indexes = view === "favorites" ? favoriteIndexes : catalogIndexes
      if (!indexes) return null
      const limits =
        view === "favorites" ? NO_LIMITS : { text: FUSE_LIMIT, idPrefix: ID_PREFIX_LIMIT }
      return searchTags(source, indexes, q, filters, limits)
    }
    // With nothing typed, All lists nothing and Favorites lists every favorite
    if (view === "all") return null
    const tags = source.filter((tag) => passesFilters(tag, filters))
    return { tags, available: tags.length, matches: undefined }
  }, [view, source, debouncedQuery, filters, catalogIndexes, favoriteIndexes])

  // Sampled ids are resolved against the current source, so tags unfavorited
  // since sampling drop out. A sample with nothing left is ignored.
  const sampled = useMemo(() => {
    if (!sample || !source) return null
    const byId = new Map(source.map((t) => [t.id, t]))
    const tags = sample.tagIds.map((id) => byId.get(id)).filter((t): t is Tag => !!t)
    if (tags.length === 0) return null
    const dropped = sample.tagIds.length - tags.length
    return { tags, available: sample.available - dropped, matches: undefined }
  }, [sample, source])

  const result = sampled ?? searched
  // A plain list of all favorites isn't a set of "matches", so it gets no count
  const isPlainList =
    !sampled &&
    !debouncedQuery.trim() &&
    !filters.type &&
    !filters.parts &&
    !filters.learningTracks &&
    view === "favorites"

  function handleQueryChange(value: string) {
    setQuery(value)
    setSample(null)
  }

  function handleFilterChange(change: Partial<typeof filters>) {
    setFilters((f) => ({ ...f, ...change }))
    // With an empty search box the sample stays; otherwise results take over
    if (query.trim()) setSample(null)
  }

  // Only deliberate choices are remembered, never the view named by a link
  function chooseView(next: TagsView) {
    saveTagsView(next)
    if (next === view) return
    setView(next)
    setSample(null)
  }

  function handleSurpriseMe() {
    if (!source) return
    const pool = source.filter((tag) => passesFilters(tag, filters))
    const copy = [...pool]
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    const tagIds = copy.slice(0, SURPRISE_COUNT).map((t) => t.id)
    setSample({ tagIds, available: pool.length })
  }

  return (
    <div className="max-w-2xl mx-auto py-4 px-4 flex flex-col gap-4">
      <AppTitle />

      {/* Search runs as you type, so submitting only needs to dismiss the mobile keyboard */}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          e.currentTarget.querySelector("input")?.blur()
        }}
      >
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search barbershop tags..."
            className="w-full py-2 pl-9 pr-3 text-base border border-[var(--border)] rounded-md bg-inherit text-inherit focus:outline-2 focus:outline-[var(--accent)] focus:border-transparent"
            disabled={view === "all" && isDownloading}
          />
        </div>
      </form>

      <fieldset
        aria-label="View"
        className="flex m-0 p-1 gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]"
      >
        {VIEWS.map((option) => {
          const selected = option.view === view
          return (
            <button
              key={option.view}
              type="button"
              className="flex-1 py-1 text-sm"
              style={
                selected
                  ? { backgroundColor: "var(--accent)", color: "var(--on-accent)" }
                  : undefined
              }
              onClick={() => chooseView(option.view)}
              aria-pressed={selected}
            >
              {option.label}
            </button>
          )
        })}
      </fieldset>

      {view === "all" && isSeeding && (
        <p className="text-sm text-[var(--text-muted)] m-0">Loading tag database…</p>
      )}

      {isDownloading && downloadProgress && (
        <p className="text-sm text-[var(--text-muted)] m-0">
          Downloading… {downloadProgress.fetched.toLocaleString()}
          {downloadProgress.total > 0 && ` / ${downloadProgress.total.toLocaleString()}`}
          {" tags"}
        </p>
      )}

      {source !== null && (
        <div className="flex flex-wrap gap-2 items-center">
          <select
            className="font-sans text-sm py-[0.3rem] px-2 border border-[var(--border)] rounded-md bg-[var(--bg-surface)] text-[var(--text)] cursor-pointer"
            value={filters.type}
            onChange={(e) => handleFilterChange({ type: e.target.value })}
          >
            <option value="">All types</option>
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            className="font-sans text-sm py-[0.3rem] px-2 border border-[var(--border)] rounded-md bg-[var(--bg-surface)] text-[var(--text)] cursor-pointer"
            value={filters.parts}
            onChange={(e) => handleFilterChange({ parts: e.target.value })}
          >
            <option value="">All parts</option>
            {partsOptions.map((p) => (
              <option key={p} value={p}>
                {p} parts
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 min-h-8 text-sm cursor-pointer">
            <input
              type="checkbox"
              className="size-4 m-0 accent-[var(--accent)]"
              checked={filters.learningTracks}
              onChange={(e) => handleFilterChange({ learningTracks: e.target.checked })}
            />
            Learning tracks
          </label>
          <button
            type="button"
            className="ml-auto flex items-center gap-1 text-sm"
            style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
            onClick={handleSurpriseMe}
          >
            <Dices size={16} />
            Surprise Me!
          </button>
        </div>
      )}

      {result && result.tags.length > 0 && (
        <>
          {!isPlainList && (
            <p className="text-sm text-[var(--text-muted)] m-0">
              {`${result.available.toLocaleString()} matches${result.available > result.tags.length ? `, showing ${result.tags.length}` : ""}`}
            </p>
          )}
          <ul className="list-none p-0 m-0 flex flex-col gap-2">
            {result.tags.map((tag) => (
              <TagListItem
                key={tag.id}
                tag={tag}
                onClick={() => navigate(`/tag/${tag.id}`)}
                fieldMatches={result.matches?.get(tag.id)}
                query={query}
                isFavorited={!!favorites[tag.id]}
              />
            ))}
          </ul>
        </>
      )}

      {view === "all" && result && result.tags.length === 0 && query.trim() && (
        <p className="text-[var(--text-muted)] text-sm">No tags found for "{query.trim()}".</p>
      )}

      {view === "favorites" && result && result.tags.length === 0 && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-[var(--text-muted)] text-sm m-0">
            {favoriteTags.length === 0
              ? "No favorites yet. Open a tag and tap the heart to save it here."
              : debouncedQuery.trim()
                ? `No favorites match "${debouncedQuery.trim()}".`
                : "No favorites match these filters."}
          </p>
          {debouncedQuery.trim() && (
            <button
              type="button"
              className="text-sm"
              style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
              onClick={() => chooseView("all")}
            >
              Search all tags
            </button>
          )}
        </div>
      )}
    </div>
  )
}
