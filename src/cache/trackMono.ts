const MONO_KEY = "trackMono"

// Whether tag tracks play in mono; off when unset or storage fails
export function getTrackMono(): boolean {
  try {
    return localStorage.getItem(MONO_KEY) === "on"
  } catch {
    return false
  }
}

export function saveTrackMono(on: boolean): void {
  try {
    localStorage.setItem(MONO_KEY, on ? "on" : "off")
  } catch {
    // Remembering the choice is best-effort
  }
}
