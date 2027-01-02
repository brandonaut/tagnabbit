import { describe, expect, it } from "vite-plus/test"
import { trackName } from "./trackName"

describe("trackName", () => {
  it("removes audio file extensions", () => {
    expect(trackName("Sweet Adeline - Lead.mp3")).toBe("Sweet Adeline - Lead")
    expect(trackName("Rehearsal.M4A")).toBe("Rehearsal")
    expect(trackName("Tag.v2.flac")).toBe("Tag.v2")
  })

  it("keeps names that have no extension", () => {
    expect(trackName("Mr. Sandman")).toBe("Mr. Sandman")
    expect(trackName("Take 1.25")).toBe("Take 1.25")
    expect(trackName(".mp3")).toBe(".mp3")
  })
})
