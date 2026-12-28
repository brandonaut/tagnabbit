import { beforeEach, expect, it, vi } from "vitest"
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
  }) as Tag

it("saves favorites with their tracks but without videos", () => {
  addFavorite(tag("1"))
  addFavorites([tag("2")])
  expect(getFavorites()).toEqual({
    "1": { id: "1", tracks: { Lead: "mp3" } },
    "2": { id: "2", tracks: { Lead: "mp3" } },
  })
})
