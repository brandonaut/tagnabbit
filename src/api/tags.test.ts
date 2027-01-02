import { DOMParser } from "@xmldom/xmldom"
import { beforeAll, describe, expect, it, vi } from "vite-plus/test"
import { hasPlayableTrack } from "../tracks"
import { parseTagsXml } from "./tags"

beforeAll(() => {
  vi.stubGlobal("DOMParser", DOMParser)
})

function parse(inner: string) {
  return parseTagsXml(`<tags available="1" count="1"><tag><id>7</id>${inner}</tag></tags>`).tags[0]
}

const video = (code: string, multitrack = "No", by = "", facebook = "") =>
  `<video><id>1</id><Multitrack>${multitrack}</Multitrack><Code>${code}</Code>
   <Facebook>${facebook}</Facebook><SungBy>${by}</SungBy></video>`

describe("tracks", () => {
  it("reads the file type of all nine fields", () => {
    const fields = "AllParts Tenor Lead Bari Bass Other1 Other2 Other3 Other4".split(" ")
    const tag = parse(fields.map((f) => `<${f} type="mp3">https://x/${f}</${f}>`).join(""))
    expect(tag.tracks).toEqual(Object.fromEntries(fields.map((f) => [f, "mp3"])))
  })

  it("is empty, not missing, for a tag without tracks", () => {
    expect(parse("<AllParts /><Bass />").tracks).toEqual({})
  })

  it.each([
    ["mp3", true],
    ["m4a", true],
    ["ogg", true],
    ["mid", true],
    ["midi", true],
    ["MP3", true],
    ["wma", false],
    ["", false],
  ])("type %j is playable: %s", (type, playable) => {
    expect(hasPlayableTrack(parse(`<Lead type="${type}">https://x/y</Lead>`))).toBe(playable)
  })

  it("doesn't count a teaching video as a track", () => {
    expect(hasPlayableTrack(parse("<TeachVid>abcdefghijk</TeachVid>"))).toBe(false)
  })
})

describe("videos", () => {
  it("lists teaching, multitrack, then performance, each in the site's order", () => {
    const tag = parse(
      `<TeachVid>teach-vid_1</TeachVid><Teacher>Ann</Teacher><videos>${
        video("performanc1", "No", "Quartet") +
        video("multitrack1", "Yes", "Bob") +
        video("performanc2") +
        video("multitrack2", "Yes")
      }</videos>`,
    )
    expect(tag.videos).toEqual([
      { code: "teach-vid_1", kind: "teaching", by: "Ann" },
      { code: "multitrack1", kind: "multitrack", by: "Bob" },
      { code: "multitrack2", kind: "multitrack", by: "" },
      { code: "performanc1", kind: "performance", by: "Quartet" },
      { code: "performanc2", kind: "performance", by: "" },
    ])
  })

  it("lists the same video once", () => {
    const tag = parse(
      `<TeachVid>aaaaaaaaaaa</TeachVid><videos>${
        video("aaaaaaaaaaa") + video("bbbbbbbbbbb") + video("bbbbbbbbbbb")
      }</videos>`,
    )
    expect(tag.videos?.map((v) => v.code)).toEqual(["aaaaaaaaaaa", "bbbbbbbbbbb"])
  })

  it("leaves out Facebook entries and malformed codes", () => {
    const tag = parse(
      `<videos>${
        video("", "No", "", "https://www.facebook.com/1") +
        video("tooshort") +
        video("waytoolongcode") +
        video("a/../b?c=d1")
      }</videos>`,
    )
    expect(tag.videos).toEqual([])
  })
})

describe("details", () => {
  it("reads them, keeping line breaks and the notation file's type", () => {
    const tag = parse(
      `<Lyrics>Heart of my heart\nI love you</Lyrics><Notes>It&#039;s slow</Notes>
       <SungBy>Quartet</SungBy><SungYear>1978</SungYear><Quartet>Singer</Quartet>
       <Recording>single part only</Recording><Arranged>late 1950s</Arranged>
       <Collection>classic</Collection><Classic>24</Classic>
       <Notation type="MUS">https://x/y</Notation>`,
    )
    expect(tag).toMatchObject({
      lyrics: "Heart of my heart\nI love you",
      notes: "It's slow",
      sungBy: "Quartet",
      sungYear: "1978",
      quartet: "Singer",
      recording: "single part only",
      arranged: "late 1950s",
      collection: "classic",
      classic: "24",
      notation: "mus",
    })
  })

  it("are empty, not missing, when the site has none", () => {
    expect(parse("<Lyrics /><Notes /><Notation />")).toMatchObject({
      lyrics: "",
      notes: "",
      sungBy: "",
      sungYear: "",
      quartet: "",
      recording: "",
      arranged: "",
      collection: "",
      classic: "",
      notation: "",
    })
  })

  it("doesn't take the singer of a video for the tag's", () => {
    const tag = parse(`<SungBy /><videos>${video("aaaaaaaaaaa", "No", "Ann")}</videos>`)
    expect(tag.sungBy).toBe("")
  })
})
