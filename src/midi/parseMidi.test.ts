import { describe, expect, it } from "vite-plus/test"
import { parseMidi } from "./parseMidi"

const text = (s: string) => [...s].map((c) => c.charCodeAt(0))
const u32 = (n: number) => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255]
const track = (...events: number[][]) => {
  const data = [...events.flat(), 0, 0xff, 0x2f, 0]
  return [...text("MTrk"), ...u32(data.length), ...data]
}
// 96 ticks per quarter note, so 96 ticks last 0.5 s at the default tempo
const file = (format: number, tracks: number[][], division = [0, 96]) =>
  new Uint8Array([
    ...text("MThd"),
    ...u32(6),
    0,
    format,
    0,
    tracks.length,
    ...division,
    ...tracks.flat(),
  ]).buffer
const tempo = (delta: number, us: number) => [delta, 0xff, 0x51, 3, ...u32(us).slice(1)]
const summary = (buffer: ArrayBuffer) =>
  parseMidi(buffer).map((n) => [n.pitch, +n.start.toFixed(4), +n.duration.toFixed(4)])

describe("parseMidi", () => {
  it("reads format 0", () => {
    const notes = parseMidi(file(0, [track([0, 0x90, 60, 127], [96, 0x80, 60, 0])]))
    expect(notes).toEqual([{ pitch: 60, start: 0, duration: 0.5, velocity: 1 }])
  })

  it("merges the tracks of format 1 and applies the tempo of the first to all", () => {
    const midi = file(1, [
      track(tempo(0, 1_000_000)),
      track([96, 0x90, 60, 80], [96, 0x80, 60, 0]),
      track([0, 0x91, 48, 80], [96, 0x81, 48, 0]),
    ])
    expect(summary(midi)).toEqual([
      [48, 0, 1],
      [60, 1, 1],
    ])
  })

  it("handles running status, and note-on without velocity as note-off", () => {
    const midi = file(0, [track([0, 0x90, 60, 80], [96, 60, 0], [0, 62, 80], [96, 62, 0])])
    expect(summary(midi)).toEqual([
      [60, 0, 0.5],
      [62, 0.5, 0.5],
    ])
  })

  it("follows tempo changes, also during a note", () => {
    const midi = file(0, [
      track(
        [0, 0x90, 60, 80],
        tempo(96, 1_000_000),
        [96, 0x80, 60, 0],
        [0, 0x90, 62, 80],
        [96, 0x80, 62, 0],
      ),
    ])
    expect(summary(midi)).toEqual([
      [60, 0, 1.5],
      [62, 1.5, 1],
    ])
  })

  it("ends overlapping notes of the same pitch in the order they began", () => {
    const midi = file(0, [
      track([0, 0x90, 60, 80], [48, 0x90, 60, 80], [48, 0x80, 60, 0], [48, 0x80, 60, 0]),
    ])
    expect(summary(midi)).toEqual([
      [60, 0, 0.5],
      [60, 0.25, 0.5],
    ])
  })

  it("keeps the same pitch on two channels apart", () => {
    const midi = file(0, [
      track([0, 0x90, 60, 80], [0, 0x91, 60, 80], [48, 0x81, 60, 0], [48, 0x80, 60, 0]),
    ])
    expect(summary(midi)).toEqual([
      [60, 0, 0.5],
      [60, 0, 0.25],
    ])
  })

  it("leaves out percussion and skips other events", () => {
    const midi = file(0, [
      track(
        [0, 0xc0, 5],
        [0, 0xb0, 7, 100],
        [0, 0xf0, 2, 1, 0xf7],
        [0, 0x99, 38, 100],
        [0, 0x90, 60, 80],
        [96, 0x89, 38, 0],
        [0, 0x80, 60, 0],
      ),
    ])
    expect(summary(midi)).toEqual([[60, 0, 0.5]])
  })

  it("ends a note that is never released with its track", () => {
    expect(summary(file(0, [track([0, 0x90, 60, 80], [96, 0xc0, 1])]))).toEqual([[60, 0, 0.5]])
  })

  it("skips unknown chunks", () => {
    const chunk = [...text("XFIH"), ...u32(2), 1, 2]
    const midi = file(0, [track([0, 0x90, 60, 80], [96, 0x80, 60, 0])])
    const bytes = [...new Uint8Array(midi)]
    bytes.splice(14, 0, ...chunk)
    expect(summary(new Uint8Array(bytes).buffer)).toEqual([[60, 0, 0.5]])
  })

  it("rejects a file cut off anywhere", () => {
    const midi = file(0, [track([0, 0x90, 60, 80], [96, 0x80, 60, 0])])
    for (let length = 0; length < midi.byteLength; length++) {
      expect(() => parseMidi(midi.slice(0, length))).toThrow()
    }
  })

  it("rejects other files and unsupported kinds", () => {
    const notes = track([0, 0x90, 60, 80], [96, 0x80, 60, 0])
    expect(() => parseMidi(new Uint8Array(text("<html>not a midi file")).buffer)).toThrow("Not a")
    expect(() => parseMidi(file(2, [notes]))).toThrow("format")
    expect(() => parseMidi(file(1, [notes], [0xe7, 40]))).toThrow("timing")
    expect(() => parseMidi(file(0, [track()]))).toThrow("no notes")
  })
})
