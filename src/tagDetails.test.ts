import { expect, it } from "vite-plus/test"
import type { Tag } from "./api/tags"
import {
  formatCollection,
  formatNotation,
  formatSungBy,
  formatTrackStyle,
  isFromOlderVersion,
} from "./tagDetails"

const tag = (details: Partial<Tag>) => details as Tag

it("recognizes tags from older versions by their missing lyrics, not by empty ones", () => {
  expect(isFromOlderVersion(tag({ tracks: {} }))).toBe(true)
  expect(isFromOlderVersion(tag({ lyrics: "" }))).toBe(false)
})

it.each([
  ["classic", "24", "Classic Tags #24"],
  ["100", "92", "100 Days: 100 Tags #92"],
  ["easytags", "", "Easy Tags"],
  ["newtags", "3", "newtags #3"],
  ["__proto__", "", "__proto__"],
  ["", "", ""],
])("names collection %j, number %j", (collection, classic, expected) => {
  expect(formatCollection(tag({ collection, classic }))).toBe(expected)
})

it.each([
  ["Quartet", "1978", "Quartet (1978)"],
  ["Quartet", "", "Quartet"],
  ["", "1951", ""],
  ["", "", ""],
])("formats singer %j, year %j", (sungBy, sungYear, expected) => {
  expect(formatSungBy(tag({ sungBy, sungYear }))).toBe(expected)
})

it("capitalizes the track style", () => {
  expect(formatTrackStyle(tag({ recording: "single part only" }))).toBe("Single part only")
  expect(formatTrackStyle(tag({}))).toBe("")
})

it.each([
  ["mscz", "MuseScore (.mscz)"],
  ["musx", "Finale (.musx)"],
  ["abc", ".abc"],
  ["constructor", ".constructor"],
  ["", ""],
])("names notation type %j", (notation, expected) => {
  expect(formatNotation(tag({ notation }))).toBe(expected)
})
