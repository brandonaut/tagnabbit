import { beforeEach, expect, it, vi } from "vite-plus/test"
import { fetchTagById, type Tag } from "./api/tags"
import { getAdhocTag, getCachedTagById, storeAdhocTag } from "./cache/tagDatabase"
import { resolveTag } from "./resolveTag"

vi.mock("./api/tags")
vi.mock("./cache/tagDatabase")

const old = { id: "1", tracks: {} } as Tag
const current = { id: "1", tracks: {}, lyrics: "" } as Tag

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getCachedTagById).mockResolvedValue(null)
  vi.mocked(getAdhocTag).mockResolvedValue(null)
  vi.mocked(storeAdhocTag).mockResolvedValue()
})

it("uses a saved tag that has its details without fetching", async () => {
  vi.mocked(getAdhocTag).mockResolvedValue(current)
  expect(await resolveTag("1")).toBe(current)
  expect(fetchTagById).not.toHaveBeenCalled()
})

it("fetches a tag saved without lyrics again and saves it", async () => {
  vi.mocked(getAdhocTag).mockResolvedValue(old)
  vi.mocked(fetchTagById).mockResolvedValue(current)
  expect(await resolveTag("1")).toBe(current)
  expect(storeAdhocTag).toHaveBeenCalledWith(current)
})

it("falls back to the old record when fetching fails or finds nothing", async () => {
  vi.mocked(getAdhocTag).mockResolvedValue(old)
  vi.mocked(fetchTagById).mockRejectedValue(new Error("offline"))
  expect(await resolveTag("1")).toBe(old)
  vi.mocked(fetchTagById).mockResolvedValue(null)
  expect(await resolveTag("1")).toBe(old)
})

it("resolves an unknown tag to null when offline", async () => {
  vi.mocked(fetchTagById).mockRejectedValue(new Error("offline"))
  expect(await resolveTag("1")).toBeNull()
})
