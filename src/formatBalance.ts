/** A balance from -1 (left) to 1 (right) in words, e.g. "Center" or "50% L". */
export function formatBalance(value: number): string {
  if (value === 0) return "Center"
  const percent = Math.round(Math.abs(value) * 100)
  return `${percent}% ${value < 0 ? "L" : "R"}`
}
