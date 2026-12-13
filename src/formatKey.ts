/**
 * Extracts the note name from a WritKey value like "Major:G" or "Minor:Ab".
 * Returns the raw value unchanged if no colon is present.
 */
export function formatKey(raw: string): string {
  const colon = raw.lastIndexOf(":")
  return colon >= 0 ? raw.slice(colon + 1).trim() : raw.trim()
}

/** Like `formatKey`, but keeps the mode: "Minor:G" → "G minor", "Dorian:C" → "C Dorian". */
export function formatKeyWithMode(raw: string): string {
  const note = formatKey(raw)
  const mode = raw.includes(":") ? raw.slice(0, raw.lastIndexOf(":")).trim() : ""
  if (!mode || !note) return note
  // Major and minor are ordinary words; modes such as Dorian are proper names
  return `${note} ${/^(major|minor)$/i.test(mode) ? mode.toLowerCase() : mode}`
}
