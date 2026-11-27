import { describe, expect, it } from "vitest"
import type { Tag } from "./api/tags"
import { buildTagIndexes, searchTags, type TagFilters } from "./searchTags"

const NO_FILTERS: TagFilters = { type: "", parts: "", learningTracks: false }
const NO_LIMITS = { text: Number.POSITIVE_INFINITY, idPrefix: Number.POSITIVE_INFINITY }

function tag(id: string, fields: Partial<Tag> = {}): Tag {
  return {
    id,
    title: "Untitled",
    altTitle: "",
    version: "",
    key: "",
    parts: "4",
    type: "Barbershop",
    arranger: "",
    posted: "",
    downloaded: 0,
    rating: "",
    ratingCount: "",
    sheetMusicUrl: "",
    sheetMusicAltUrl: "",
    hasLearningTracks: false,
    ...fields,
  }
}

function search(source: Tag[], query: string, filters = NO_FILTERS, limits = NO_LIMITS) {
  const result = searchTags(source, buildTagIndexes(source), query, filters, limits)
  return { ...result, ids: result.tags.map((t) => t.id) }
}

describe("searchTags by id", () => {
  const source = [
    tag("120", { downloaded: 1 }),
    tag("12"),
    tag("125", { downloaded: 9 }),
    tag("312"),
  ]

  it("pins the exact id, then orders id prefixes by downloads", () => {
    const result = search(source, "12")
    expect(result.ids).toEqual(["12", "125", "120"])
    expect(result.available).toBe(3)
    expect(result.matches.get("125")).toEqual({ id: [[0, 1]] })
  })

  it("limits id prefixes but still counts all of them", () => {
    const result = search(source, "12", NO_FILTERS, { ...NO_LIMITS, idPrefix: 1 })
    expect(result.ids).toEqual(["12", "125"])
    expect(result.available).toBe(3)
  })
})

describe("searchTags by text", () => {
  it("ranks matches by field priority", () => {
    const source = [
      tag("1", { version: "heart", downloaded: 100 }),
      tag("2", { arranger: "heart" }),
      tag("3", { altTitle: "heart" }),
      tag("4", { title: "heart" }),
    ]
    const result = search(source, "heart")
    expect(result.ids).toEqual(["4", "3", "2", "1"])
    expect(result.matches.get("4")).toEqual({ title: [[0, 4]] })
  })

  const hearts = Array.from({ length: 150 }, (_, i) => tag(String(i + 1), { title: "heart" }))

  it("applies the text limit and counts everything available", () => {
    const result = search(hearts, "heart", NO_FILTERS, { ...NO_LIMITS, text: 100 })
    expect(result.tags).toHaveLength(100)
    expect(result.available).toBe(150)
  })

  it("returns every match without a limit", () => {
    const result = search(hearts, "heart")
    expect(result.tags).toHaveLength(150)
    expect(result.available).toBe(150)
  })
})

describe("searchTags filters", () => {
  const source = [
    tag("1", { title: "heart" }),
    tag("2", { title: "heart", type: "SATB" }),
    tag("3", { title: "heart", parts: "5" }),
    tag("4", { title: "heart", hasLearningTracks: true }),
  ]

  it.each([
    ["type", { type: "SATB" }, ["2"]],
    ["parts", { parts: "5" }, ["3"]],
    ["learning tracks", { learningTracks: true }, ["4"]],
  ])("filters by %s", (_name, filters, ids) => {
    const result = search(source, "heart", { ...NO_FILTERS, ...filters })
    expect(result.ids).toEqual(ids)
    expect(result.available).toBe(ids.length)
  })

  it("filters id matches too", () => {
    expect(search(source, "2", { ...NO_FILTERS, type: "Barbershop" }).ids).toEqual([])
  })
})
