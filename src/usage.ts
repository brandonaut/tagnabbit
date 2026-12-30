// Anonymous usage counts, sent to GoatCounter. Only the deployment sets the site code, so nothing
// is counted anywhere else.
const SITE_CODE = import.meta.env.VITE_GOATCOUNTER_CODE

// GoatCounter also counts repeats within this time as one visit
const REPEAT_AFTER_MS = 8 * 60 * 60 * 1000

export type UsageEvent =
  | "open-installed"
  | "open-browser"
  | "tag-viewed"
  | "track-played"
  | "pitch-pipe-opened"

export const countsUsage = !!SITE_CODE

const lastSent = new Map<UsageEvent, number>()

/** Counts an event by its name alone. Never throws, and drops the count if it can't be sent. */
export function countUse(event: UsageEvent) {
  if (!countsUsage) return
  const now = Date.now()
  const last = lastSent.get(event)
  if (last !== undefined && now - last < REPEAT_AFTER_MS) return
  lastSent.set(event, now)
  fetch(`https://${SITE_CODE}.goatcounter.com/count?p=${event}&e=true`, {
    mode: "no-cors",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    keepalive: true,
  }).catch(() => {
    // Offline or blocked, so the next occurrence may try again
    lastSent.delete(event)
  })
}

/** Counts the app as opened now, and when the user returns to it much later. */
export function startCounting(isInstalled: () => boolean) {
  const countOpen = () => {
    if (document.visibilityState === "visible") {
      countUse(isInstalled() ? "open-installed" : "open-browser")
    }
  }
  countOpen()
  document.addEventListener("visibilitychange", countOpen)
}
