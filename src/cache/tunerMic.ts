const MIC_KEY = "tunerMic"

// Whether the user left the tuner's mic on; off when unset or storage fails
export function getTunerMic(): boolean {
  try {
    return localStorage.getItem(MIC_KEY) === "on"
  } catch {
    return false
  }
}

export function saveTunerMic(on: boolean): void {
  try {
    localStorage.setItem(MIC_KEY, on ? "on" : "off")
  } catch {
    // Remembering the mic is best-effort
  }
}
