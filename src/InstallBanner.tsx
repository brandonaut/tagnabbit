import { X } from "lucide-react"
import { useEffect, useRef } from "react"
import { hasHomeScreen, type InstallKind } from "./install"

// Layout adds this to its bottom padding, so lists scroll clear of the banner
const SPACE_VAR = "--install-banner-space"
const GAP_PX = 8

interface Props {
  kind: NonNullable<InstallKind>
  onInstall: () => void
  onDismiss: () => void
}

export default function InstallBanner({ kind, onInstall, onDismiss }: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const banner = ref.current
    if (!banner) return
    const root = document.documentElement
    const observer = new ResizeObserver(() => {
      root.style.setProperty(SPACE_VAR, `${banner.offsetHeight + GAP_PX}px`)
    })
    observer.observe(banner)
    return () => {
      observer.disconnect()
      root.style.removeProperty(SPACE_VAR)
    }
  }, [])

  return (
    <section
      ref={ref}
      aria-label="Install Tagnabbit"
      className="fixed inset-x-2 bottom-[calc(3.75rem+env(safe-area-inset-bottom)+8px)] z-[45] mx-auto max-w-[560px] flex items-center gap-[9px] py-2.5 pr-1.5 pl-3 border border-[var(--border)] rounded-xl bg-[var(--bg-surface)] shadow-[0_4px_20px_rgba(0,0,0,0.35)]"
    >
      <img
        src={`${import.meta.env.BASE_URL}favicon.svg`}
        alt=""
        className="size-8 shrink-0 rounded-lg"
      />
      <div className="flex-1 min-w-0">
        <div className="font-[650] leading-[1.3]">Install Tagnabbit</div>
        <div className="text-[13px] leading-[1.4] text-[var(--text-muted)]">
          {hasHomeScreen()
            ? "Open it from your home screen, even offline."
            : "Open it in its own window, even offline."}
        </div>
      </div>
      <button
        type="button"
        className="shrink-0 min-h-11 px-3 py-0 bg-[var(--accent)] text-[var(--on-accent)]"
        onClick={onInstall}
      >
        {kind === "ios" ? "How" : "Install"}
      </button>
      <button
        type="button"
        className="shrink-0 min-h-11 px-2 py-0"
        onClick={onDismiss}
        aria-label="Dismiss"
      >
        <X size={18} />
      </button>
    </section>
  )
}
