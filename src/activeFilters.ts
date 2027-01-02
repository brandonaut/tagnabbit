import type { TagFilters } from "./searchTags"

export const NO_FILTERS: TagFilters = { type: "", parts: "", learningTracks: false }

export interface ActiveFilter {
  key: keyof TagFilters
  name: string
}

/** The filters that are set, with short names. */
export function getActiveFilters(filters: TagFilters): ActiveFilter[] {
  const active: ActiveFilter[] = []
  // "Female Barbershop (incl. SAI, HI, etc)" is too long without cutting the explanation
  if (filters.type) {
    active.push({ key: "type", name: filters.type.replace(/\s+\([^)]*\)$/, "") })
  }
  if (filters.parts) active.push({ key: "parts", name: `${filters.parts} parts` })
  if (filters.learningTracks) active.push({ key: "learningTracks", name: "Learning tracks" })
  return active
}
