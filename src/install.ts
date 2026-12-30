import { useSyncExternalStore } from "react"

// "prompt": the browser can show its own install prompt
// "ios": the user has to add the app to the home screen by hand
// null: already installed, or the browser can't install it
export type InstallKind = "prompt" | "ios" | null

// Chromium only, so it's missing from TypeScript's DOM types
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<unknown>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

interface Device {
  userAgent: string
  platform: string
  maxTouchPoints: number
}

function isIos({ userAgent, platform, maxTouchPoints }: Device): boolean {
  // iPads can report themselves as Macs, but Macs have no touch screen
  return /iPhone|iPad|iPod/.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1)
}

export function detectInstall(
  device: Device,
  standalone: boolean,
  hasPrompt: boolean,
): InstallKind {
  if (standalone) return null
  if (hasPrompt) return "prompt"
  // Most in-app browsers, which can't install, leave out "Safari/"
  return isIos(device) && device.userAgent.includes("Safari/") ? "ios" : null
}

const standaloneQuery = window.matchMedia("(display-mode: standalone)")
let promptEvent: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

function notify() {
  for (const listener of listeners) listener()
}

function setPromptEvent(event: BeforeInstallPromptEvent | null) {
  promptEvent = event
  notify()
}

// Added on load, not in a component, because the event can fire before the first render
window.addEventListener("beforeinstallprompt", (e) => {
  // Stops the browser from showing its own install bar as well
  e.preventDefault()
  setPromptEvent(e as BeforeInstallPromptEvent)
})
window.addEventListener("appinstalled", () => setPromptEvent(null))
// Installing can turn the open tab into the app's window
standaloneQuery.addEventListener("change", notify)

// Whether this is the installed app rather than a browser tab
export function isStandalone(): boolean {
  return (
    standaloneQuery.matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function getInstallKind(): InstallKind {
  return detectInstall(window.navigator, isStandalone(), promptEvent !== null)
}

function subscribe(callback: () => void) {
  listeners.add(callback)
  return () => {
    listeners.delete(callback)
  }
}

export function useInstallKind(): InstallKind {
  return useSyncExternalStore(subscribe, getInstallKind)
}

// Opens the browser's prompt. Resolves to true if the user cancelled it.
export async function promptInstall(): Promise<boolean> {
  const event = promptEvent
  if (!event) return false
  // Each event works only once; the browser may send another later
  setPromptEvent(null)
  try {
    await event.prompt()
    return (await event.userChoice).outcome === "dismissed"
  } catch {
    return false
  }
}

// Whether an installed app lands on a home screen rather than opening as a desktop window
export function hasHomeScreen(device: Device = window.navigator): boolean {
  return isIos(device) || /Android/.test(device.userAgent)
}
