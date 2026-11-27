export type TagsView = "all" | "favorites"

const VIEW_KEY = "tagsView"

export function isTagsView(value: unknown): value is TagsView {
  return value === "all" || value === "favorites"
}

// The view the user last chose; storage failures fall back to "all"
export function getTagsView(): TagsView {
  try {
    const stored = localStorage.getItem(VIEW_KEY)
    return isTagsView(stored) ? stored : "all"
  } catch {
    return "all"
  }
}

export function saveTagsView(view: TagsView): void {
  try {
    localStorage.setItem(VIEW_KEY, view)
  } catch {
    // Remembering the view is best-effort
  }
}
