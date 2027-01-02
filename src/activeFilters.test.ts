import { describe, expect, it } from "vite-plus/test"
import { getActiveFilters, NO_FILTERS } from "./activeFilters"

describe("getActiveFilters", () => {
  it("returns nothing when no filter is set", () => {
    expect(getActiveFilters(NO_FILTERS)).toEqual([])
  })

  it("names every filter that is set", () => {
    expect(getActiveFilters({ type: "Barbershop", parts: "4", learningTracks: true })).toEqual([
      { key: "type", name: "Barbershop" },
      { key: "parts", name: "4 parts" },
      { key: "learningTracks", name: "Learning tracks" },
    ])
  })

  it("leaves out the explanation at the end of a type", () => {
    const type = "Female Barbershop (incl. SAI, HI, etc)"
    expect(getActiveFilters({ ...NO_FILTERS, type })).toEqual([
      { key: "type", name: "Female Barbershop" },
    ])
  })
})
