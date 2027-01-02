import { describe, expect, it } from "vite-plus/test"
import type { Tag } from "./api/tags"
import { fillInTracks, getTracks, notationUrl, trackTagId, trackUrl } from "./tracks"

const tag = (id: string, tracks?: Tag["tracks"]) => ({ id, tracks }) as Tag

describe("getTracks", () => {
  it("orders tracks and separates files that can't be played", () => {
    const { playable, unplayable } = getTracks(
      tag("1", { Other1: "mp3", Bass: "wma", Tenor: "mid", AllParts: "m4a" }),
    )
    expect(playable.map((t) => t.label)).toEqual(["Full mix", "Tenor", "Other 1"])
    expect(unplayable.map((t) => t.label)).toEqual(["Bass"])
  })

  it("has none for a tag saved without tracks", () => {
    expect(getTracks(tag("1"))).toEqual({ playable: [], unplayable: [] })
  })
})

it("finds the tag of a track URL", () => {
  expect(trackTagId(trackUrl("2627", "Bass"))).toBe("2627")
})

it("links to a tag's notation file", () => {
  expect(notationUrl("3687")).toBe(
    "https://www.barbershoptags.com/dbaction.php?action=DownloadFile&dbase=tags&id=3687&fldname=Notation",
  )
})

describe("fillInTracks", () => {
  const catalog = [tag("1", { Lead: "mp3" }), tag("2", { Bass: "mp3" })]

  it("takes missing tracks from the catalog and keeps known ones", () => {
    const own = tag("2", {})
    const filled = fillInTracks([tag("1"), own], catalog)
    expect(filled[0].tracks).toEqual({ Lead: "mp3" })
    expect(filled[1]).toBe(own)
  })

  it("leaves a favorite that the catalog doesn't have", () => {
    const missing = tag("9")
    expect(fillInTracks([missing], catalog)[0]).toBe(missing)
  })

  it("returns the same tags before the catalog has loaded", () => {
    const tags = [tag("1")]
    expect(fillInTracks(tags, null)).toBe(tags)
  })
})
