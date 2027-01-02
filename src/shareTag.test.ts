import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { shareTag, tagShareText, tagShareUrl } from "./shareTag"

const tag = { id: "1234", title: "Lost", altTitle: "Alt Title", arranger: "Joe Smith" }
const url = "https://example.com/#/tag/1234"

beforeEach(() => {
  vi.stubGlobal("location", { origin: "https://example.com", search: "?utm=x" })
})

afterEach(() => vi.unstubAllGlobals())

function stubNavigator({ share, writeText = vi.fn(async () => {}) }: Record<string, unknown> = {}) {
  vi.stubGlobal("navigator", { share, clipboard: { writeText } })
  return writeText
}

describe("tagShareText", () => {
  it.each([
    ["Alt Title", "Joe Smith", "Tag #1234: Lost (Alt Title) - arr. Joe Smith"],
    ["", "Joe Smith", "Tag #1234: Lost - arr. Joe Smith"],
    ["Alt Title", "", "Tag #1234: Lost (Alt Title)"],
    ["", "", "Tag #1234: Lost"],
  ])("with alt title %j and arranger %j", (altTitle, arranger, expected) => {
    expect(tagShareText({ ...tag, altTitle, arranger })).toBe(expected)
  })
})

describe("tagShareUrl", () => {
  it("is the app address and the tag route only", () => {
    expect(tagShareUrl("1234")).toBe(url)
  })
})

describe("shareTag", () => {
  it("shares the title, text and URL", async () => {
    const share = vi.fn(async () => {})
    const writeText = stubNavigator({ share })
    expect(await shareTag(tag)).toBe("shared")
    expect(share).toHaveBeenCalledWith({ title: "Lost", text: tagShareText(tag), url })
    expect(writeText).not.toHaveBeenCalled()
  })

  it("does nothing when the user cancels", async () => {
    const share = vi.fn(async () => {
      throw new DOMException("cancelled", "AbortError")
    })
    const writeText = stubNavigator({ share })
    expect(await shareTag(tag)).toBe("cancelled")
    expect(writeText).not.toHaveBeenCalled()
  })

  it("copies the URL when sharing is unsupported", async () => {
    const writeText = stubNavigator()
    expect(await shareTag(tag)).toBe("copied")
    expect(writeText).toHaveBeenCalledWith(url)
  })

  it("copies the URL when sharing fails", async () => {
    const share = vi.fn(async () => {
      throw new DOMException("nope", "NotAllowedError")
    })
    const writeText = stubNavigator({ share })
    expect(await shareTag(tag)).toBe("copied")
    expect(writeText).toHaveBeenCalledWith(url)
  })

  it("reports failure when the URL can't be copied", async () => {
    stubNavigator({
      writeText: vi.fn(async () => {
        throw new Error("denied")
      }),
    })
    expect(await shareTag(tag)).toBe("failed")
  })

  it("reports failure when there is no clipboard", async () => {
    vi.stubGlobal("navigator", {})
    expect(await shareTag(tag)).toBe("failed")
  })
})
