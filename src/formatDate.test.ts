import { describe, expect, it } from "vite-plus/test"
import { formatDate } from "./formatDate"

describe("formatDate", () => {
  it("pads the month and day", () => {
    expect(formatDate(new Date(2026, 2, 9))).toBe("2026-03-09")
  })

  it("uses the local date late in the evening", () => {
    expect(formatDate(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31")
  })
})
