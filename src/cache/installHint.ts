const DISMISSED_KEY = "installHintDismissed"

// Whether the user dismissed the install banner; false when unset or storage fails
export function getInstallHintDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISSED_KEY) === "yes"
  } catch {
    return false
  }
}

export function saveInstallHintDismissed(): void {
  try {
    localStorage.setItem(DISMISSED_KEY, "yes")
  } catch {
    // Remembering the dismissal is best-effort
  }
}
