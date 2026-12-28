const BALANCE_KEY = "trackBalance"

/** Balance of split tag tracks, from -1 (left) to 1 (right). Centered when unset or damaged. */
export function getTrackBalance(): number {
  try {
    const balance = Number(localStorage.getItem(BALANCE_KEY))
    return Math.abs(balance) <= 1 ? balance : 0
  } catch {
    return 0
  }
}

export function saveTrackBalance(balance: number): void {
  try {
    localStorage.setItem(BALANCE_KEY, String(balance))
  } catch {
    // Remembering the choice is best-effort
  }
}
