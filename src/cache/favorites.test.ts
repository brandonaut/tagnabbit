import { beforeEach, expect, it, vi } from "vite-plus/test"
import type { Tag } from "../api/tags"
import { addFavorite, addFavorites, getFavorites } from "./favorites"

beforeEach(() => {
  const store = new Map<string, string>()
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  })
})

const tag = (id: string) =>
  ({
    id,
    tracks: { Lead: "mp3" },
    videos: [{ code: "aaaaaaaaaaa", kind: "teaching", by: "" }],
    lyrics: "Heart of my heart",
    notes: "Slowly",
    sungBy: "Quartet",
    sungYear: "1978",
    quartet: "Singer",
    recording: "single part only",
    arranged: "2011",
    collection: "classic",
    classic: "24",
    notation: "mscz",
  }) as Tag

it("saves favorites with their tracks but without videos and details", () => {
  addFavorite(tag("1"))
  addFavorites([tag("2")])
  expect(getFavorites()).toEqual({
    "1": { id: "1", tracks: { Lead: "mp3" } },
    "2": { id: "2", tracks: { Lead: "mp3" } },
  })
})
