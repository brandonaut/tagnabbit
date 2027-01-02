import { expect, it } from "vite-plus/test"
import { isSplit } from "./splitTrack"

const tone = (cycles: number) =>
  Float32Array.from({ length: 8000 }, (_, i) => Math.sin((2 * Math.PI * cycles * i) / 8000))
const mix = (a: Float32Array, b: Float32Array, shareOfB: number) =>
  a.map((v, i) => v * (1 - shareOfB) + b[i] * shareOfB)

const part = tone(220)
const others = tone(330)

it("counts separate channels as split", () => {
  expect(isSplit(part, others)).toBe(true)
})

it("counts channels that leak a little as split", () => {
  expect(isSplit(mix(part, others, 0.15), mix(others, part, 0.15))).toBe(true)
})

it("doesn't count a part that is only towards one side as split", () => {
  expect(isSplit(mix(part, others, 0.35), mix(others, part, 0.35))).toBe(false)
})

it("doesn't count identical channels as split, whatever their volume", () => {
  expect(isSplit(part, part)).toBe(false)
  expect(
    isSplit(
      part,
      part.map((v) => v * 0.1),
    ),
  ).toBe(false)
})

// Mixed evenly they cancel out, so the slider is needed to hear anything
it("counts channels of opposite phase as split", () => {
  expect(
    isSplit(
      part,
      part.map((v) => -v),
    ),
  ).toBe(true)
})

it("doesn't count silent or empty channels as split", () => {
  const silence = new Float32Array(8000)
  expect(isSplit(silence, silence)).toBe(false)
  expect(isSplit(part, silence)).toBe(false)
  expect(isSplit(silence, part)).toBe(false)
  expect(isSplit(new Float32Array(0), new Float32Array(0))).toBe(false)
})
