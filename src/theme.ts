export type ThemeChoice = "system" | "light" | "dark"

const THEME_KEY = "theme"
const LIGHT_QUERY = "(prefers-color-scheme: light)"

function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === "system" || value === "light" || value === "dark"
}

// The saved choice; "system" when unset, unrecognized or storage fails
export function getThemeChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    return isThemeChoice(saved) ? saved : "system"
  } catch {
    return "system"
  }
}

export function saveThemeChoice(choice: ThemeChoice): void {
  try {
    localStorage.setItem(THEME_KEY, choice)
  } catch {
    // Remembering the theme is best-effort
  }
}

// Sets the light or dark theme that index.css reads. The inline script in
// index.html does the same with the saved choice before the first paint, so
// keep the storage key and the rule for "system" in step with it.
export function applyTheme(choice: ThemeChoice): void {
  const light = choice === "system" ? matchMedia(LIGHT_QUERY).matches : choice === "light"
  document.documentElement.dataset.theme = light ? "light" : "dark"
}

// Calls back when the device switches between light and dark; returns a cleanup function
export function onDeviceThemeChange(callback: () => void): () => void {
  const query = matchMedia(LIGHT_QUERY)
  query.addEventListener("change", callback)
  return () => query.removeEventListener("change", callback)
}
