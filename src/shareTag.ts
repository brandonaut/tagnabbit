import type { Tag } from "./api/tags"

export type ShareOutcome = "shared" | "cancelled" | "copied" | "failed"

type ShareableTag = Pick<Tag, "id" | "title" | "altTitle" | "arranger">

export function tagShareText({ id, title, altTitle, arranger }: ShareableTag): string {
  const alt = altTitle ? ` (${altTitle})` : ""
  const by = arranger ? ` - arr. ${arranger}` : ""
  return `Tag #${id}: ${title}${alt}${by}`
}

// Built from parts so nothing else in the address bar gets shared
export function tagShareUrl(id: string): string {
  return `${location.origin}${import.meta.env.BASE_URL}#/tag/${id}`
}

// Opens the system share sheet, or copies the link where that isn't possible
export async function shareTag(tag: ShareableTag): Promise<ShareOutcome> {
  const url = tagShareUrl(tag.id)

  if (navigator.share) {
    try {
      await navigator.share({ title: tag.title, text: tagShareText(tag), url })
      return "shared"
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return "cancelled"
    }
  }

  try {
    // Throws where there is no clipboard, e.g. outside a secure context
    await navigator.clipboard.writeText(url)
    return "copied"
  } catch {
    return "failed"
  }
}
