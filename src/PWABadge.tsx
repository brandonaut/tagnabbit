import { type ReactNode, useEffect, useRef } from "react"
import { useRegisterSW } from "virtual:pwa-register/react"
import { useMessageSpace } from "./useMessageSpace"
import { LATEST_RELEASE_URL } from "./version"

interface Props {
  // Shares the spot above the tab bar with the messages here; null when not wanted
  installBanner: ReactNode
  // Holds all messages back, for as long as the pitch pipe is in their place
  hidden: boolean
}

function PWABadge({ installBanner, hidden }: Props) {
  const messageRef = useRef<HTMLDivElement>(null)
  // check for updates every hour
  const period = 60 * 60 * 1000

  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, r) {
      if (period <= 0) return
      if (r?.active?.state === "activated") {
        registerPeriodicSync(period, swUrl, r)
      } else if (r?.installing) {
        r.installing.addEventListener("statechange", (e) => {
          const sw = e.target as ServiceWorker
          if (sw.state === "activated") registerPeriodicSync(period, swUrl, r)
        })
      }
    },
  })

  function close() {
    setOfflineReady(false)
    setNeedRefresh(false)
  }

  // An update matters more than the banner, and the banner more than being ready offline
  const showBanner = !!installBanner && !needRefresh

  // Cleared, not just hidden, so the message doesn't pop up once the banner goes away
  useEffect(() => {
    if (showBanner && offlineReady) setOfflineReady(false)
  }, [showBanner, offlineReady, setOfflineReady])

  const showMessage = !hidden && !showBanner && (offlineReady || needRefresh)
  useMessageSpace(messageRef, showMessage)

  if (hidden) return null
  if (showBanner) return installBanner

  return (
    <div role="alert" aria-labelledby="toast-message">
      {showMessage && (
        <div
          ref={messageRef}
          className="fixed right-0 bottom-[calc(3.75rem+max(env(safe-area-inset-bottom),var(--track-player-height,0px)))] landscape:bottom-[calc(3.75rem+env(safe-area-inset-bottom))] landscape:max-w-[calc(100%-var(--track-player-width,0px)-3rem-env(safe-area-inset-left))] m-4 p-3 border border-[var(--border)] rounded z-[60] text-left shadow-[3px_4px_5px_0_rgba(0,0,0,0.4)] bg-[var(--bg-surface)] text-[var(--text)]"
        >
          <div className="mb-2">
            {offlineReady ? (
              <span id="toast-message">App ready to work offline</span>
            ) : (
              <span id="toast-message">Update available.</span>
            )}
          </div>
          <div>
            {needRefresh && (
              <button
                type="button"
                className="border border-[var(--border)] outline-none mr-[5px] rounded-sm py-[3px] px-[10px]"
                style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
                onClick={() => updateServiceWorker(true)}
              >
                Reload
              </button>
            )}
            {needRefresh && (
              <a
                href={LATEST_RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[var(--border)] outline-none mr-[5px] rounded-sm py-[3px] px-[10px] inline-block no-underline"
              >
                What's new
              </a>
            )}
            <button
              type="button"
              className="border border-[var(--border)] outline-none mr-[5px] rounded-sm py-[3px] px-[10px]"
              style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
              onClick={() => close()}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PWABadge

/**
 * This function will register a periodic sync check every hour, you can modify the interval as needed.
 */
function registerPeriodicSync(period: number, swUrl: string, r: ServiceWorkerRegistration) {
  if (period <= 0) return

  setInterval(async () => {
    if ("onLine" in navigator && !navigator.onLine) return

    const resp = await fetch(swUrl, {
      cache: "no-store",
      headers: {
        cache: "no-store",
        "cache-control": "no-cache",
      },
    })

    if (resp?.status === 200) await r.update()
  }, period)
}
