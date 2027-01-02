import { expect, it } from "vite-plus/test"
import { isSameLength } from "./trackPlayback"

it.each([
  [18.7, 18.7, true],
  [18.7, 18.8, true],
  [18.8, 18.7, true],
  [18.7, 18.81, false],
  [17.5, 18.7, false],
])("lengths %f and %f keep the position: %s", (a, b, same) => {
  expect(isSameLength(a, b)).toBe(same)
})
