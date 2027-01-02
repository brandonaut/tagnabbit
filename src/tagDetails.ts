import type { Tag } from "./api/tags"

/** Whether the tag was saved by an older version, and so lacks some details. */
export function isFromOlderVersion(tag: Tag): boolean {
  return tag.lyrics === undefined
}

// The site's own names
const COLLECTIONS = new Map([
  ["classic", "Classic Tags"],
  ["100", "100 Days: 100 Tags"],
  ["easytags", "Easy Tags"],
])

/** The tag's collection and its number in it, e.g. "Classic Tags #24". */
export function formatCollection({ collection, classic }: Tag): string {
  if (!collection) return ""
  const name = COLLECTIONS.get(collection) ?? collection
  return classic ? `${name} #${classic}` : name
}

/** Who sang the tag, with the year if it's known, e.g. "Bluegrass Student Union (1978)". */
export function formatSungBy({ sungBy, sungYear }: Tag): string {
  if (!sungBy) return ""
  return sungYear ? `${sungBy} (${sungYear})` : sungBy
}

/** How the learning tracks were made, in the site's words. */
export function formatTrackStyle({ recording = "" }: Tag): string {
  return recording.charAt(0).toUpperCase() + recording.slice(1)
}

const NOTATION_FORMATS = new Map([
  ["cap", "capella"],
  ["mscx", "MuseScore"],
  ["mscz", "MuseScore"],
  ["mus", "Finale"],
  ["musx", "Finale"],
  ["mxl", "MusicXML"],
  ["nwc", "NoteWorthy Composer"],
  ["sib", "Sibelius"],
  ["xml", "MusicXML"],
])

/** Names the format of the tag's notation file, e.g. "MuseScore (.mscz)". */
export function formatNotation({ notation }: Tag): string {
  if (!notation) return ""
  const name = NOTATION_FORMATS.get(notation)
  return name ? `${name} (.${notation})` : `.${notation}`
}
