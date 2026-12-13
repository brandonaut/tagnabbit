import { describe, expect, it } from "vitest"
import { formatKeyWithMode } from "./formatKey"

describe("formatKeyWithMode", () => {
  it.each([
    ["Major:G", "G major"],
    ["Minor:G", "G minor"],
    ["Dorian:C", "C Dorian"],
    ["Major:F#", "F# major"],
    ["Minor:Bb", "Bb minor"],
    [" G ", "G"],
    ["", ""],
  ])("formats %j as %j", (raw, expected) => {
    expect(formatKeyWithMode(raw)).toBe(expected)
  })
})
