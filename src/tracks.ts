import type { Tag, TrackField } from "./api/tags"

// In the order the player offers them
export const TRACK_FIELDS = [
  "AllParts",
  "Tenor",
  "Lead",
  "Bari",
  "Bass",
  "Other1",
  "Other2",
  "Other3",
  "Other4",
] as const satisfies readonly TrackField[]

const LABELS: Record<TrackField, string> = {
  AllParts: "Full mix",
  Tenor: "Tenor",
  Lead: "Lead",
  Bari: "Bari",
  Bass: "Bass",
  Other1: "Other 1",
  Other2: "Other 2",
  Other3: "Other 3",
  Other4: "Other 4",
}

const MIDI_TYPES = ["mid", "midi"]

// MIME types by the site's file types. MIDI is rendered to audio by the app itself.
const AUDIO_TYPES: Record<string, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
  wav: "audio/wav",
}

export interface Track {
  field: TrackField
  label: string
  // Lowercase file type, e.g. "mp3"
  type: string
  url: string
}

const FILE_URL = "https://www.barbershoptags.com/dbaction.php?action=DownloadFile&dbase=tags"

function fileUrl(tagId: string, field: TrackField | "Notation"): string {
  return `${FILE_URL}&id=${encodeURIComponent(tagId)}&fldname=${field}`
}

export function trackUrl(tagId: string, field: TrackField): string {
  return fileUrl(tagId, field)
}

export function notationUrl(tagId: string): string {
  return fileUrl(tagId, "Notation")
}

/** The id of the tag that a track URL belongs to. */
export function trackTagId(url: string): string | null {
  return new URL(url).searchParams.get("id")
}

export function isMidi(type: string): boolean {
  return MIDI_TYPES.includes(type)
}

/** The MIME type of a file the browser plays, or undefined for other files. */
export function audioMimeType(type: string): string | undefined {
  return AUDIO_TYPES[type]
}

function isPlayable(type: string): boolean {
  return isMidi(type) || type in AUDIO_TYPES
}

/** A tag's audio files in order, split by whether the app can play their format. */
export function getTracks(tag: Pick<Tag, "id" | "tracks">): {
  playable: Track[]
  unplayable: Track[]
} {
  const all = TRACK_FIELDS.flatMap((field): Track[] => {
    const type = tag.tracks?.[field]
    return type ? [{ field, label: LABELS[field], type, url: trackUrl(tag.id, field) }] : []
  })
  return {
    playable: all.filter((t) => isPlayable(t.type)),
    unplayable: all.filter((t) => !isPlayable(t.type)),
  }
}

export function hasPlayableTrack(tag: Pick<Tag, "tracks">): boolean {
  return Object.values(tag.tracks ?? {}).some(isPlayable)
}

/**
 * Tags saved by older versions have no `tracks`, so this takes them from the catalog. Tags the
 * catalog doesn't have, or doesn't know the tracks of either, are returned as they are.
 */
export function fillInTracks(tags: Tag[], catalog: Tag[] | null): Tag[] {
  const missing = new Set(tags.filter((t) => !t.tracks).map((t) => t.id))
  if (!catalog || missing.size === 0) return tags
  const known = new Map(catalog.filter((t) => missing.has(t.id)).map((t) => [t.id, t.tracks]))
  return tags.map((tag) => {
    const tracks = tag.tracks ?? known.get(tag.id)
    return tracks === tag.tracks ? tag : { ...tag, tracks }
  })
}
