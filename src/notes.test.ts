import { expect, test } from "vite-plus/test"
import { ENHARMONIC, getKeyNote, NOTE_FREQUENCIES, NOTE_NAMES, primaryNoteName } from "./notes"

// Every spelling that tag keys use
const KEY_NOTES = "A A# Ab B Bb C C# Cb D D# Db E Eb F F# G G# Gb".split(" ")

test.each(KEY_NOTES)("%s has a frequency and a place on the wheel", (note) => {
  expect(NOTE_FREQUENCIES[note]).toBeGreaterThan(0)
  expect(NOTE_NAMES).toContain(ENHARMONIC[note] ?? note)
})

test.each(Object.entries(ENHARMONIC))("%s sounds the same as %s", (a, b) => {
  expect(NOTE_FREQUENCIES[a]).toBe(NOTE_FREQUENCIES[b])
})

test("accidentals go by their common name, naturals by their only one", () => {
  expect([0, 1, 3, 6, 8, 10].map(primaryNoteName)).toEqual(["C", "C#", "D#", "F#", "Ab", "Bb"])
})

test("a tag's key gives its note, unless it doesn't name one", () => {
  expect(getKeyNote("Major:Bb")).toBe("Bb")
  expect(getKeyNote("Minor:G")).toBe("G")
  expect(getKeyNote("")).toBeNull()
  expect(getKeyNote("Major:")).toBeNull()
  expect(getKeyNote("Unknown")).toBeNull()
})
