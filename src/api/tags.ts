import { proxyUrl } from "../proxyUrl.ts"
import { TRACK_FIELDS } from "../tracks.ts"

export type TrackField =
  | "AllParts"
  | "Tenor"
  | "Lead"
  | "Bari"
  | "Bass"
  | "Other1"
  | "Other2"
  | "Other3"
  | "Other4"

export type VideoKind = "teaching" | "multitrack" | "performance"

export interface TagVideo {
  // YouTube id
  code: string
  kind: VideoKind
  // Who performs or teaches it; may be empty
  by: string
}

export interface Tag {
  id: string
  title: string
  altTitle: string
  version: string
  key: string
  parts: string
  type: string
  arranger: string
  posted: string
  downloaded: number
  rating: string
  ratingCount: string
  sheetMusicUrl: string
  sheetMusicAltUrl: string
  // File type of each audio track the tag has. Missing on tags saved before this was stored.
  tracks?: Partial<Record<TrackField, string>>
  // Missing on tags saved before this was stored, and on favorites
  videos?: TagVideo[]
  // The rest is missing on tags saved before it was stored, and on favorites.
  // Empty when the site has nothing. Years are free text, such as "late 1950s".
  lyrics?: string
  notes?: string
  sungBy?: string
  sungYear?: string
  // Who recorded the learning tracks, and how
  quartet?: string
  recording?: string
  arranged?: string
  // "classic", "100" or "easytags", and the tag's number in the collection
  collection?: string
  classic?: string
  // File type of the notation file, e.g. "mscz"
  notation?: string
}

export interface SearchResult {
  available: number
  count: number
  tags: Tag[]
}

function getText(el: Element, tag: string): string {
  return el.getElementsByTagName(tag)[0]?.textContent?.trim() ?? ""
}

// The lowercase type of the file a field links to, or an empty string without a file
function getFileType(tag: Element, field: string): string {
  const el = tag.getElementsByTagName(field)[0]
  if (!el?.textContent?.trim()) return ""
  return el.getAttribute("type")?.trim().toLowerCase() || "unknown"
}

function parseTracks(tag: Element): Tag["tracks"] {
  const tracks: Tag["tracks"] = {}
  for (const field of TRACK_FIELDS) {
    const type = getFileType(tag, field)
    if (type) tracks[field] = type
  }
  return tracks
}

// Codes become part of URLs, so anything else is left out
const YOUTUBE_ID = /^[\w-]{11}$/
const VIDEO_KINDS: VideoKind[] = ["teaching", "multitrack", "performance"]

// Teaching video first, then multitracks, then performances, each in the site's order
function parseVideos(tag: Element): TagVideo[] {
  const all: TagVideo[] = [
    { code: getText(tag, "TeachVid"), kind: "teaching", by: getText(tag, "Teacher") },
    ...Array.from(tag.getElementsByTagName("video")).map(
      (el): TagVideo => ({
        code: getText(el, "Code"),
        kind: getText(el, "Multitrack").toLowerCase() === "yes" ? "multitrack" : "performance",
        by: getText(el, "SungBy"),
      }),
    ),
  ]
  const seen = new Set<string>()
  return VIDEO_KINDS.flatMap((kind) => all.filter((v) => v.kind === kind)).filter(({ code }) => {
    if (!YOUTUBE_ID.test(code) || seen.has(code)) return false
    seen.add(code)
    return true
  })
}

export function parseTagsXml(xml: string): SearchResult {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xml, "text/xml")

  if (doc.getElementsByTagName("parsererror").length > 0) {
    throw new Error("Invalid response from server")
  }

  const tagsEl = doc.getElementsByTagName("tags")[0]
  const available = parseInt(tagsEl?.getAttribute("available") ?? "0", 10)
  const count = parseInt(tagsEl?.getAttribute("count") ?? "0", 10)

  const tags: Tag[] = Array.from(doc.getElementsByTagName("tag")).map((el) => ({
    id: getText(el, "id"),
    title: getText(el, "Title"),
    altTitle: getText(el, "AltTitle"),
    version: getText(el, "Version"),
    key: getText(el, "WritKey"),
    parts: getText(el, "Parts"),
    type: getText(el, "Type"),
    arranger: getText(el, "Arranger"),
    posted: getText(el, "Posted"),
    downloaded: parseInt(getText(el, "Downloaded") || "0", 10),
    rating: getText(el, "Rating"),
    ratingCount: getText(el, "RatingCount"),
    sheetMusicUrl: getText(el, "SheetMusic"),
    sheetMusicAltUrl: getText(el, "SheetMusicAlt"),
    tracks: parseTracks(el),
    videos: parseVideos(el),
    lyrics: getText(el, "Lyrics"),
    notes: getText(el, "Notes"),
    // Videos have a SungBy too, but the tag's own is always there and comes first
    sungBy: getText(el, "SungBy"),
    sungYear: getText(el, "SungYear"),
    quartet: getText(el, "Quartet"),
    recording: getText(el, "Recording"),
    arranged: getText(el, "Arranged"),
    collection: getText(el, "Collection"),
    classic: getText(el, "Classic"),
    notation: getFileType(el, "Notation"),
  }))

  return { available, count, tags }
}

export async function searchTags(query: string): Promise<SearchResult> {
  const url = proxyUrl(`https://www.barbershoptags.com/api.php?q=${encodeURIComponent(query)}`)
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return parseTagsXml(await response.text())
}

// Reuses the text-search endpoint since the API has no confirmed id-only
// parameter, filtering the results down to an exact id match.
export async function fetchTagById(id: string): Promise<Tag | null> {
  const result = await searchTags(id)
  return result.tags.find((tag) => tag.id === id) ?? null
}

const PAGE_SIZE = 500

export async function getTagCount(): Promise<number> {
  const url = proxyUrl("https://www.barbershoptags.com/api.php?n=1&start=1")
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return parseTagsXml(await response.text()).available
}

export async function fetchAllTags(
  onProgress: (fetched: number, total: number) => void,
): Promise<Tag[]> {
  const client = "tagnabbit"
  const firstResponse = await fetch(
    proxyUrl(`https://www.barbershoptags.com/api.php?n=${PAGE_SIZE}&start=1&client=${client}`),
  )
  if (!firstResponse.ok) throw new Error(`Request failed: ${firstResponse.status}`)

  const first = parseTagsXml(await firstResponse.text())
  const total = first.available
  const allTags: Tag[] = [...first.tags]
  onProgress(allTags.length, total)

  let start = PAGE_SIZE + 1
  while (allTags.length < total) {
    const response = await fetch(
      proxyUrl(
        `https://www.barbershoptags.com/api.php?n=${PAGE_SIZE}&start=${start}&client=${client}`,
      ),
    )
    if (!response.ok) throw new Error(`Request failed: ${response.status}`)

    const page = parseTagsXml(await response.text())
    if (page.tags.length === 0) break // safety valve
    allTags.push(...page.tags)
    onProgress(allTags.length, total)
    start += PAGE_SIZE
  }

  return allTags
}
