import { expect, test } from "vitest"
import { ENHARMONIC, NOTE_FREQUENCIES, NOTE_NAMES } from "./notes"

// Every spelling that tag keys use
const KEY_NOTES = "A A# Ab B Bb C C# Cb D D# Db E Eb F F# G G# Gb".split(" ")

test.each(KEY_NOTES)("%s has a frequency and a place on the wheel", (note) => {
  expect(NOTE_FREQUENCIES[note]).toBeGreaterThan(0)
  expect(NOTE_NAMES).toContain(ENHARMONIC[note] ?? note)
})

test.each(Object.entries(ENHARMONIC))("%s sounds the same as %s", (a, b) => {
  expect(NOTE_FREQUENCIES[a]).toBe(NOTE_FREQUENCIES[b])
})
